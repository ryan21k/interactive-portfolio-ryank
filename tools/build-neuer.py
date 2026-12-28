"""Build the original Neuer head with Blender's background Python runner."""

import base64
import json
import math
import struct
import sys
from pathlib import Path

import bpy


# Height, half width, front and back depth, measured in meters.
PROFILE = [(-.139, .003, .060, .053), (-.128, .045, .087, -.012),
           (-.107, .072, .105, -.051), (-.075, .092, .105, -.088),
           (-.032, .102, .104, -.111), (.015, .101, .101, -.125),
           (.050, .102, .107, -.124), (.085, .099, .104, -.114),
           (.113, .081, .084, -.094), (.137, .048, .048, -.062),
           (.148, .002, -.003, -.008)]


def profile(y):
    for i, (lo, hi) in enumerate(zip(PROFILE, PROFILE[1:])):
        if y <= hi[0]:
            prev, following = PROFILE[max(0, i-1)], PROFILE[min(len(PROFILE)-1, i+2)]
            t = (y-lo[0])/(hi[0]-lo[0])
            return tuple(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+
                               (-a+3*b-3*c+d)*t**3)
                         for a,b,c,d in zip(prev[1:],lo[1:],hi[1:],following[1:]))
    return PROFILE[-1][1:]


def peak(x, y, cx, cy, w, h):
    return math.exp(-((x-cx)/w)**2-((y-cy)/h)**2)


def surface(y, angle):
    radius, front, back = profile(y)
    x = math.sin(angle)*radius
    toward = math.cos(angle)
    depth = (front+back)/2 + (front-back)/2*math.copysign(abs(toward)**.65,toward)
    a = abs(x)
    relief = (.017*peak(x,y,0,.013,.016,.042) + .030*peak(x,y,0,-.021,.019,.015)
              + .013*peak(a,y,.019,-.027,.011,.010) - .009*peak(a,y,.048,.021,.025,.016)
              + .010*peak(a,y,.052,.046,.031,.010) + .009*peak(a,y,.068,-.015,.029,.023)
              + .010*peak(x,y,0,-.061,.039,.016) + .006*peak(x,y,0,-.105,.035,.017))
    return x, depth + relief*max(0,toward)**2


def mix(color, target, amount):
    return tuple(a+(b-a)*amount for a,b in zip(color,target))


def face_color(x,y,angle):
    color = (.56,.322,.216)
    forward = max(0,math.cos(angle))**3
    a = abs(x)
    pores = .009*math.sin(904*x+598*y)*math.cos(717*y-401*x)
    color = tuple(c+pores for c in color)
    color = mix(color,(.48,.239,.161),forward*.32*peak(a,y,.071,-.025,.025,.028))
    color = mix(color,(.34,.223,.173),forward*.28*peak(x,y,0,-.101,.08,.031))
    color = mix(color,(.097,.050,.026),forward*.85*peak(a,y,.048,.046-.18*(a-.048),.030,.007))
    color = mix(color,(.14,.063,.045),forward*.85*peak(a,y,.014,-.032,.006,.004))
    color = mix(color,(.35,.127,.092),forward*.68*peak(x,y,0,-.061,.038,.010))
    color = mix(color,(.15,.045,.037),forward*.8*peak(x,y,0,-.062+.11*abs(x),.036,.0036))
    return color


def grid(name, rows, columns, vertex, color, close_bottom=True):
    positions, colors, quads = [], [], []
    for row in range(rows+1):
        for column in range(columns):
            angle = 2*math.pi*column/columns
            x,y,z = vertex(row/rows,angle)
            positions.append((x,-z,y))
            colors.append(color(x,y,angle))
    for row in range(rows):
        for column in range(columns):
            a = row*columns+column
            b = row*columns+(column+1)%columns
            quads.append((a,a+columns,b+columns,b))
    quads.append(tuple(range(columns)))
    if close_bottom:
        quads.append(tuple(reversed(range(rows*columns,(rows+1)*columns))))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(positions,[],quads)
    mesh.update()
    mesh.calc_loop_triangles()
    data = [value for v in mesh.vertices for value in (v.co.x,v.co.z,-v.co.y,v.normal.x,v.normal.z,-v.normal.y)]
    indices = [i for triangle in mesh.loop_triangles for i in triangle.vertices]
    pack = lambda fmt, values: base64.b64encode(struct.pack('<'+str(len(values))+fmt,*values)).decode('ascii')
    return [pack('f',data),pack('B',[round(v*255) for rgb in colors for v in rgb]),pack('H',indices)]


def head(t,angle):
    y = .148-.287*t
    x,z = surface(y,angle)
    return x,y,z


def hair(t,angle):
    front = (1+math.cos(angle))/2
    edge = -.035+.119*front**1.65+.010*math.sin(angle*3+.8)*front
    y = .148-(.148-edge)*t
    x,z = surface(y,angle)
    strand = .0018*math.sin(38*angle+18*t+6*math.sin(angle))
    volume = (.006+.011*front*(1-t)**.7+strand)*math.sin(t*math.pi/2)**.55
    return x+math.sin(angle)*volume, y+.010*(1-t), z+math.cos(angle)*volume


def hair_color(x,y,angle):
    grain = .011*math.sin(53*angle+194*y)+.008*math.sin(39*angle+271*y)
    return .100+grain,.057+grain*.8,.031+grain*.6


meshes = [grid('Face',120,112,head,face_color),grid('Side-parted hair',40,112,hair,hair_color,False)]
Path(sys.argv[sys.argv.index('--')+1]).write_text('const neuerSculpt = '+json.dumps(meshes,separators=(',',':'))+'\n',encoding='utf-8')
