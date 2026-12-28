"""Export the refined Blender goalkeeper body and its skin weights for Three.js."""

import base64
import json
import sys
from array import array
from pathlib import Path

import bpy


def encode(data):
    if sys.byteorder != 'little':
        data.byteswap()
    return base64.b64encode(data.tobytes()).decode('ascii')


rig = bpy.data.objects['Neuer | goalkeeper rig']
bones = list(rig.data.bones)
bone_indices = {bone.name: i for i, bone in enumerate(bones)}
head_parts = {'Head and neck', 'Eye (realistic) L', 'Eye (realistic) R',
              'Hair top', 'Hair sides', 'Eyebrows', 'Eyelashes', 'Stubble'}


def point(vector):
    return (vector.x, vector.z - .905, -vector.y)


positions = array('h')
colors = array('B')
joints = array('B')
weights = array('B')
indices = array('I')

for obj in bpy.context.scene.objects:
    if obj.parent != rig or obj.name in head_parts or obj.type not in {'MESH', 'CURVE', 'FONT'}:
        continue
    for modifier in obj.modifiers:
        if modifier.type == 'ARMATURE':
            modifier.show_viewport = False
    evaluated = obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
    mesh = evaluated.to_mesh()
    mesh.calc_loop_triangles()
    normal_matrix = obj.matrix_world.to_3x3().inverted().transposed()
    remap = {}
    for triangle in mesh.loop_triangles:
        material = mesh.materials[triangle.material_index]
        rgb = material.diffuse_color[:3]
        for index in triangle.vertices:
            key = (index, triangle.material_index)
            if key not in remap:
                remap[key] = len(positions) // 6
                vertex = mesh.vertices[index]
                normal = (normal_matrix @ vertex.normal).normalized()
                data = (*point(obj.matrix_world @ vertex.co), normal.x, normal.z, -normal.y)
                positions.extend(round(c * 32767) for c in data)
                colors.extend(round(c * 255) for c in rgb)
                if obj.parent_type == 'BONE':
                    influences = [(bone_indices[obj.parent_bone], 1)]
                else:
                    influences = sorted(((bone_indices[obj.vertex_groups[g.group].name], g.weight)
                                         for g in vertex.groups if g.weight > .0001),
                                        key=lambda pair: -pair[1])[:4]
                    if not influences:
                        raise ValueError(f'Missing vertex weights on {obj.name}: {index}')
                total = sum(w for _, w in influences)
                quantized = [round(w / total * 255) for _, w in influences]
                quantized[0] += 255 - sum(quantized)
                joints.extend([i for i, _ in influences] + [0] * (4 - len(influences)))
                weights.extend(quantized + [0] * (4 - len(influences)))
            indices.append(remap[key])
    evaluated.to_mesh_clear()

data = dict(bones=[(b.name, b.parent.name if b.parent else None, point(b.head_local), point(b.tail_local))
                   for b in bones], geometry=[encode(a) for a in (positions, colors, joints, weights, indices)])
Path(sys.argv[sys.argv.index('--') + 1]).write_text('const neuerBody = ' + json.dumps(data, separators=(',', ':')) + '\n', encoding='utf8')
