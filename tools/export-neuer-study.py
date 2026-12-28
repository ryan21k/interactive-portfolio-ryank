"""Blender background export: open the study, then run this script with -- output.js."""

import base64
import json
import math
import random
import sys
from array import array
from pathlib import Path

import bpy
from mathutils import Vector


def encode(values):
    if sys.byteorder != 'little':
        values.byteswap()
    return base64.b64encode(values.tobytes()).decode('ascii')


class Part:
    def __init__(self):
        self.points = array('h')
        self.colors = array('B')
        self.indices = array('I')

    def vertex(self, p, n, color):
        self.points.extend(round(c * 32767) for c in (p.x, p.z, -p.y, n.x, n.z, -n.y))
        self.colors.extend(round(min(1, max(0, c)) * 255) for c in color[:3])

    def export(self):
        return [encode(self.points), encode(self.colors), encode(self.indices)]


def painted_mesh(name, attribute):
    obj = bpy.data.objects[name]
    for modifier in obj.modifiers:
        modifier.show_viewport = False
    reduction = obj.modifiers.new('Web geometry reduction', 'DECIMATE')
    reduction.ratio = .48 if name == 'Head and neck' else .34
    evaluated = obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
    mesh = evaluated.to_mesh()
    mesh.calc_loop_triangles()
    part = Part()
    colors = mesh.color_attributes[attribute].data
    normal_matrix = obj.matrix_world.to_3x3().inverted().transposed()
    for v in mesh.vertices:
        part.vertex(obj.matrix_world @ v.co, (normal_matrix @ v.normal).normalized(), colors[v.index].color)
    part.indices.extend(index for triangle in mesh.loop_triangles for index in triangle.vertices)
    evaluated.to_mesh_clear()
    return part.export()


def hair_mesh():
    part = Part()
    rng = random.Random(20)
    groups = [('Hair top', 3400, .00069, (.145, .083, .044)),
              ('Hair sides', 3600, .00067, (.112, .059, .028)),
              ('Eyebrows', 750, .00037, (.115, .052, .024)),
              ('Eyelashes', 380, .00021, (.065, .031, .017))]
    for name, count, radius, base in groups:
        obj = bpy.data.objects[name]
        curves = obj.data.curves
        for index in sorted(rng.sample(range(len(curves)), min(count, len(curves)))):
            curve = curves[index]
            source = curve.points
            if len(source) < 2:
                continue
            samples = min(len(source), 4)
            points = [obj.matrix_world @ source[round(i * (len(source) - 1) / (samples - 1))].position
                      for i in range(samples)]
            start = len(part.points) // 6
            tint = rng.uniform(.65, 1.35)
            color = tuple(channel * tint for channel in base)
            for i, point in enumerate(points):
                direction = (points[min(i + 1, samples - 1)] - points[max(i - 1, 0)]).normalized()
                across = direction.cross(Vector((0, 0, 1))).normalized()
                if across.length_squared < .01:
                    across = direction.cross(Vector((1, 0, 0))).normalized()
                up = direction.cross(across)
                for side in range(3):
                    angle = side * math.tau / 3
                    normal = math.cos(angle) * across + math.sin(angle) * up
                    part.vertex(point + normal * radius * (1 - .72 * i / (samples - 1)), normal, color)
                if i == 0:
                    continue
                for side in range(3):
                    a = start + (i - 1) * 3 + side
                    b = start + (i - 1) * 3 + (side + 1) % 3
                    part.indices.extend((a, b, a + 3, b, b + 3, a + 3))
    return part.export()


parts = [painted_mesh('Head and neck', 'skin'), painted_mesh('Eye (realistic) L', 'eye'),
         painted_mesh('Eye (realistic) R', 'eye'), hair_mesh()]
destination = Path(sys.argv[sys.argv.index('--') + 1])
destination.write_text('const neuerSculpt = ' + json.dumps(parts, separators=(',', ':')) + '\n', encoding='utf-8')
