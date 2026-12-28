"""Export a goalkeeper's Blender rig at rest for Three.js."""

import base64
import json
import sys
from array import array
from pathlib import Path

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree


def encode(data):
    if sys.byteorder != 'little':
        data.byteswap()
    return base64.b64encode(data.tobytes()).decode('ascii')


output, *options = sys.argv[sys.argv.index('--') + 1:]
keeper = options[0] if options else 'Neuer'
rig = bpy.data.objects[f'{keeper} rig']
rig.data.pose_position = 'REST'
bones = list(rig.data.bones)
bone_indices = {bone.name: i for i, bone in enumerate(bones)}
bone_names = {'Root': 'root', 'spine_03': 'chest', 'neck_01': 'neck'}
for suffix, side in [('l', 'L'), ('r', 'R')]:
    for source, target in [('upperarm', 'upper_arm'), ('lowerarm', 'forearm'),
                           ('calf', 'shin'), ('thigh', 'thigh'), ('foot', 'foot'),
                           ('hand', 'hand')]:
        bone_names[f'{source}_{suffix}'] = f'{target}.{side}'
position_scale = 1.25


def point(vector):
    return (vector.x, vector.z - .905, -vector.y)


positions = array('h')
colors = array('B')
joints = array('B')
weights = array('B')
indices = array('I')
hair = []

for obj in rig.children:
    for modifier in obj.modifiers:
        if modifier.type in {'ARMATURE', 'SUBSURF'}:
            modifier.show_viewport = False

bpy.context.view_layer.update()
depsgraph = bpy.context.evaluated_depsgraph_get()
jersey = bpy.data.objects['GK jersey (long sleeve)'].evaluated_get(depsgraph)
jersey_surface = BVHTree.FromPolygons(
    [jersey.matrix_world @ vertex.co for vertex in jersey.data.vertices],
    [polygon.vertices for polygon in jersey.data.polygons],
)
number_faces = {'Number 1 front': -1, 'Number 1 back': 1}
hair_colors = {'Hair top': (.09, .056, .031), 'Hair sides': (.07, .044, .028),
               'Eyebrows': (.09, .057, .034), 'Eyelashes': (.035, .023, .017),
               'Stubble': (.12, .081, .063), 'Stubble dark': (.045, .029, .022),
               'Stubble grey': (.27, .24, .22)}

for obj in rig.children:
    evaluated = obj.evaluated_get(depsgraph)
    if obj.type == 'CURVES':
        segments = array('h')
        for curve in evaluated.data.curves:
            points = [point(evaluated.matrix_world @ p.position) for p in curve.points]
            for start, end in zip(points, points[1:]):
                segments.extend(round(c * 32767 / position_scale) for c in (*start, *end))
        hair.append((hair_colors[obj.name], encode(segments)))
        continue
    if obj.type != 'MESH':
        continue
    mesh = evaluated.to_mesh()
    mesh.calc_loop_triangles()
    normal_matrix = evaluated.matrix_world.to_3x3().inverted().transposed()
    vertex_colors = mesh.color_attributes.get('skin') or mesh.color_attributes.get('eye')
    remap = {}
    for triangle in mesh.loop_triangles:
        material = mesh.materials[triangle.material_index]
        shader = next(n for n in material.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
        rgb = shader.inputs['Base Color'].default_value[:3]
        for index in triangle.vertices:
            key = (index, triangle.material_index)
            if key not in remap:
                remap[key] = len(positions) // 6
                vertex = mesh.vertices[index]
                normal = (normal_matrix @ vertex.normal).normalized()
                world = evaluated.matrix_world @ vertex.co
                if obj.name in number_faces:
                    side = number_faces[obj.name]
                    hit, _, _, _ = jersey_surface.ray_cast(
                        Vector((world.x, side, world.z)), Vector((0, -side, 0)))
                    if hit is not None:
                        world.y = hit.y + side * .003
                xyz = point(world)
                data = (*(c / position_scale for c in xyz), normal.x, normal.z, -normal.y)
                positions.extend(round(c * 32767) for c in data)
                color = vertex_colors.data[index].color[:3] if vertex_colors else rgb
                colors.extend(round(min(1, max(0, c)) * 255) for c in color)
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

data = dict(bones=[(bone_names.get(b.name, b.name),
                    bone_names.get(b.parent.name, b.parent.name) if b.parent else None,
                    point(b.head_local), point(b.tail_local)) for b in bones],
            positionScale=position_scale, hair=hair,
            geometry=[encode(a) for a in (positions, colors, joints, weights, indices)])
Path(output).write_text(f'const {keeper.lower()}Body = ' + json.dumps(data, separators=(',', ':')) + '\n', encoding='utf8')
