"""Build a rounded, closed sculpture hull from the original alpha silhouette.

Optional asset regeneration: python3 scripts/build-hero-mesh.py
Requires Pillow, NumPy, and Shapely. The site has no runtime dependencies/build step.
"""
from pathlib import Path
import struct
import numpy as np
from PIL import Image
from shapely import contains_xy, distance, points
from shapely.geometry import MultiLineString
from shapely.ops import polygonize

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'images/header-decoration.png'
TARGET = ROOT / 'images/hero-sculpture-mesh.bin'

width = 241
image = Image.open(SOURCE).convert('RGBA')
height = round(width * image.height / image.width)
alpha = np.asarray(image.resize((width, height), Image.Resampling.LANCZOS))[:, :, 3] / 255.0
aspect = image.width / image.height
vertices, indices, cache, edges = [], [], {}, []

def vertex(point, side):
    x, y, _ = point
    key = (round(x, 8), round(y, 8), side)
    if key not in cache:
        cache[key] = len(vertices)
        vertices.append([x, y, side])
    return cache[key]

def clipped_triangle(corners):
    result = []
    for i, current in enumerate(corners):
        previous = corners[i-1]
        if (current[2] >= 0.5) != (previous[2] >= 0.5):
            t = (0.5-previous[2])/(current[2]-previous[2])
            result.append((previous[0]+t*(current[0]-previous[0]), previous[1]+t*(current[1]-previous[1]), 0.5))
        if current[2] >= 0.5: result.append(current)
    return result

for y in range(height-1):
    for x in range(width-1):
        corners = [(x,y,alpha[y,x]), (x+1,y,alpha[y,x+1]), (x+1,y+1,alpha[y+1,x+1]), (x,y+1,alpha[y+1,x])]
        for triangle in [(0,1,2), (0,2,3)]:
            polygon = clipped_triangle([corners[i] for i in triangle])
            for i, p in enumerate(polygon):
                q = polygon[i-1]
                if p[2] == q[2] == 0.5:
                    edges.append([(round(p[0],8),round(p[1],8)),(round(q[0],8),round(q[1],8))])
            for i in range(1,len(polygon)-1):
                for side in [0,1]:
                    face = [vertex(polygon[j],side) for j in [0,i,i+1]]
                    indices.extend(face[::-1] if side else face)

boundary = MultiLineString(edges)
outline = max(polygonize(boundary),key=lambda p:p.area)
xy = np.asarray(vertices)[:,:2]
side = np.asarray(vertices)[:,2]

def signed_distance(coords):
    d = distance(points(coords),boundary)
    return np.where(contains_xy(outline,coords[:,0],coords[:,1]),d,-d)

# Exact contour distance prevents a sawtooth bevel from the sampling grid.
d = np.maximum(0,signed_distance(xy))
maximum = max(d.max(),1)
r = np.minimum(d/maximum,1)
profile = np.sqrt(r*(2-r))
thickness = np.where(side==1,0.19,-0.15)
z = thickness*profile
step = 0.15
gx = (signed_distance(xy+[step,0])-signed_distance(xy-[step,0]))/(2*step)
gy = (signed_distance(xy+[0,-step])-signed_distance(xy+[0,step]))/(2*step)
slope = thickness*(1-r)/(maximum*np.maximum(profile,0.0001))
normals = np.column_stack([-gx*slope*(width-1)/2,-gy*slope*(height-1)*aspect/2,np.ones(len(xy))])
normals *= np.where(side==1,1,-1)[:,None]
normals /= np.linalg.norm(normals,axis=1)[:,None]
u,v = xy[:,0]/(width-1),xy[:,1]/(height-1)
data = np.column_stack([(u-0.5)*2,(0.5-v)*2/aspect,z,normals,u,v,side]).astype('<f4')
assert len(vertices)<65536 and np.isfinite(data).all()
TARGET.write_bytes(struct.pack('<II',len(vertices),len(indices))+data.tobytes()+np.asarray(indices,dtype='<u2').tobytes())
print(f'{len(vertices)} vertices, {len(indices)//3} triangles, {TARGET.stat().st_size} bytes, depth {z.max()-z.min():.3f}')
