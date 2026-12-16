import json, sys, math
out = sys.argv[1]
P = {
 'w':'#efece3','v':'#e2ded2','b':'#1d2b6b','B':'#2d4fa3','l':'#7fb0e6','t':'#2e7d6e','y':'#e8b43a',
 'o':'#d9773b','r':'#a8342e','m':'#7a2a33','k':'#141b3d','c':'#ece2c4','s':'#9b9b9b','S':'#5c5c5c',
 'n':'#6b3b2a','p':'#e8917a','g':'#c9c5b9','d':'#2a2a2a','e':'#3f8f5b',
}
def grid(w,h,ch): return [[ch]*w for _ in range(h)]
def rect(g,x0,y0,x1,y1,ch):
  for y in range(y0,y1+1):
    for x in range(x0,x1+1):
      if 0<=y<len(g) and 0<=x<len(g[0]): g[y][x]=ch
def disk(g,cx,cy,r,ch):
  for y in range(len(g)):
    for x in range(len(g[0])):
      if (x-cx)**2+(y-cy)**2<=r*r: g[y][x]=ch
def ring(g,cx,cy,r0,r1,ch):
  for y in range(len(g)):
    for x in range(len(g[0])):
      d=(x-cx)**2+(y-cy)**2
      if r0*r0<d<=r1*r1: g[y][x]=ch
def pal(g):
  used=sorted({c for row in g for c in row})
  return {c:P[c] for c in used}
def done(g): return {'palette':pal(g),'rows':[''.join(r) for r in g]}
T={}

# 1. Union Sq frieze: arches over a blue field with a bird
W,H=32,22; g=grid(W,H,'B')
rect(g,0,0,W-1,1,'w'); 
for x in range(1,W,3): g[1][x]='b'
rect(g,0,2,W-1,2,'t'); rect(g,0,3,W-1,3,'w')
for x in range(0,W,2): g[3][x]='b'
cols=[1,10,19,28]
for i,cx in enumerate(cols):
  rect(g,cx,5,cx+1,15,'t')
for a,bx in zip(cols,cols[1:]):
  x0,x1=a+3,bx-2
  rect(g,x0+1,6,x1-1,6,'k'); rect(g,x0,7,x1,14,'k')
  g[9][(x0+x1)//2]='c'
disk(g,16,13,2.3,'l'); rect(g,17,11,19,12,'l'); g[11][19]='c'; g[12][20]='o'
rect(g,13,13,15,14,'l'); g[15][15]='o'; g[15][17]='o'; g[10][17]='w'
rect(g,0,16,W-1,16,'y'); rect(g,0,17,W-1,17,'B'); rect(g,0,18,W-1,18,'l')
rect(g,0,19,W-1,19,'t'); rect(g,0,20,W-1,21,'w')
for x in range(1,W,3): g[20][x]='b'
T['union-sq-frieze']=done(g)

# 2. Generic station mosaic: stripes + flower
g=grid(W,H,'b')
rect(g,0,0,W-1,3,'w'); 
for x in range(0,W,2): g[1][x]='s'
rect(g,0,4,W-1,5,'y'); rect(g,0,6,W-1,6,'o')
disk(g,16,13,5,'o'); disk(g,16,13,3,'p'); disk(g,16,13,1.2,'y')
for x in range(2,W,4): g[11][x]='B'; g[15][x]='B'
rect(g,0,19,W-1,19,'c'); rect(g,0,20,W-1,21,'B')
T['union-sq-mosaic']=done(g)

# 3. L train computer face
W2,H2=32,26; g=grid(W2,H2,'w')
for y in range(0,H2):
  for x in range(0,W2):
    if (x*7+y*3)%11==0: g[y][x]='v'
rect(g,9,5,22,18,'s'); rect(g,9,5,22,5,'g'); rect(g,10,6,21,17,'S')
rect(g,11,8,15,12,'k'); rect(g,16,8,20,12,'k')
rect(g,12,9,13,11,'l'); rect(g,18,9,19,11,'l'); g[9][14]='y'; g[9][20]='y'
rect(g,15,8,16,17,'s')
rect(g,11,14,12,14,'y'); rect(g,19,14,20,14,'y'); g[16][12]='m'; g[16][19]='m'
for y in (7,10,13,16):
  rect(g,1,y,2,y,'y'); rect(g,W2-3,y,W2-2,y,'y')
rect(g,0,20,W2-1,20,'k'); 
for x in range(0,W2,2): g[21][x]='m'
T['l-computer']=done(g)

# 4. Bare wall
g=grid(32,24,'w')
for y in range(24):
  for x in range(32):
    if (x*5+y*9)%7==0: g[y][x]='v'
T['bare-wall']=done(g)

# 5. Fare card pictures, 16x12
def card(bg,draw):
  g=grid(16,12,bg)
  for y in range(12):
    for x in range(16):
      if (x*3+y*5)%9==0: g[y][x]={'r':'m','B':'b','y':'o','o':'n','b':'k','c':'v','w':'v','e':'t'}.get(bg,bg)
  draw(g); return done(g)
def clock(g): disk(g,8,6,4.6,'n'); disk(g,8,6,3.6,'c'); rect(g,8,3,8,6,'k'); rect(g,8,6,10,6,'k'); g[2][8]='y'
T['card-clock']=card('m',clock)
def heart(g):
  disk(g,6,5,2.2,'y'); disk(g,10,5,2.2,'y')
  for y in range(6,11):
    w=10-y
    rect(g,8-w,y,8+w-1 if w>0 else 8,y,'y')
  disk(g,6,5,1.2,'o'); disk(g,10,5,1.2,'o'); rect(g,6,6,10,7,'o')
T['card-heart']=card('B',heart)
def phones(g): ring(g,8,7,3.4,4.6,'b'); rect(g,2,6,14,6,'y'); rect(g,3,7,4,10,'b'); rect(g,12,7,13,10,'b'); rect(g,4,8,4,9,'B'); rect(g,12,8,12,9,'B')
T['card-headphones']=card('y',phones)
def record(g): disk(g,8,6,4.6,'d'); ring(g,8,6,2.6,3.2,'S'); disk(g,8,6,1.6,'t'); g[6][8]='c'
T['card-record']=card('o',record)
def planet(g): disk(g,8,6,3.2,'o'); rect(g,2,6,14,6,'y'); g[5][2]='y'; g[7][14]='y'; disk(g,7,5,1,'p'); g[1][3]='w'; g[10][13]='w'; g[2][13]='w'
T['card-planet']=card('b',planet)
def guitar(g): disk(g,6,8,2.6,'o'); disk(g,8,6,1.9,'o'); g[8][6]='n'; 
def guitar2(g):
  guitar(g)
  for i in range(5): g[5-i][9+i]='n'
  rect(g,13,0,14,1,'n')
T['card-guitar']=card('c',guitar2)
def bubble(g): rect(g,3,2,12,7,'c'); rect(g,2,3,13,6,'c'); rect(g,4,8,5,9,'c'); rect(g,4,4,5,5,'b'); rect(g,7,4,8,5,'b'); rect(g,10,4,11,5,'b'); rect(g,3,8,12,8,'p')
T['card-bubble']=card('r',bubble)
def train(g): rect(g,4,2,11,9,'s'); rect(g,5,3,10,5,'k'); g[7][5]='y'; g[7][10]='y'; rect(g,5,10,6,10,'d'); rect(g,9,10,10,10,'d')
T['card-train']=card('B',train)
def ticket(g): rect(g,2,3,13,8,'y'); rect(g,2,5,13,5,'b'); g[7][11]='k'; g[7][12]='k'
T['card-ticket']=card('e',ticket)

def skylight(g):
  rect(g,2,8,13,10,'s')
  for x in range(3,13,2): rect(g,x,2,x,7,'w')
  rect(g,3,1,12,1,'c'); g[3][4]='y'; g[4][6]='y'; g[5][8]='y'; g[6][10]='y'
T['card-skylight']=card('b',skylight)
def tunnel(g):
  disk(g,8,10,6.5,'S'); disk(g,8,10,4.5,'k'); rect(g,0,11,15,11,'d')
  for i,c in enumerate('yorBe'): g[2][3+i*2]=c
T['card-tunnel']=card('B',tunnel)
def skate(g):
  rect(g,2,5,13,6,'w'); g[5][1]='w'; g[5][14]='w'; rect(g,3,4,12,4,'r')
  disk(g,4,8,1,'S'); disk(g,11,8,1,'S')
T['card-skateboard']=card('r',skate)
def question(g):
  rect(g,5,2,10,3,'w'); rect(g,10,3,11,5,'w'); rect(g,8,6,10,6,'w'); rect(g,8,7,9,7,'w'); rect(g,8,9,9,10,'w')
T['card-question']=card('r',question)
def sword(g):
  for i in range(8): g[1+i][4+i]='s'; g[1+i][5+i]='w' if i<7 else 's'
  rect(g,10,6,12,6,'y'); rect(g,6,9,8,9,'y'); rect(g,11,10,12,11,'n')
T['card-sword']=card('b',sword)
def mic(g):
  disk(g,8,3.5,2.5,'s'); rect(g,7,6,9,9,'d'); rect(g,5,10,11,10,'d'); g[3][7]='w'
T['card-microphone']=card('y',mic)
def boombox(g):
  rect(g,2,4,13,10,'d'); rect(g,5,2,10,2,'d'); g[3][5]='d'; g[3][10]='d'
  disk(g,5,7.5,1.8,'s'); disk(g,10.5,7.5,1.8,'s'); rect(g,7,5,8,5,'y')
T['card-boombox']=card('e',boombox)
def bow(g):
  for y in range(3,9):
    w=abs(y-6)+1
    rect(g,2,y,2+ (4-abs(y-6)) ,y,'p'); rect(g,13-(4-abs(y-6)),y,13,y,'p')
  rect(g,7,4,8,7,'r'); rect(g,6,8,6,10,'p'); rect(g,9,8,9,10,'p')
T['card-bow']=card('c',bow)

# 6. Stop thumbnails (digits in a 3x5 font on gray tiles)
FONT={'1':['.#.','##.','.#.','.#.','###'],'3':['##.','..#','.#.','..#','##.'],'4':['#.#','#.#','###','..#','..#']}
def digits(s):
  g=grid(12,12,'g')
  for y in range(12):
    for x in range(12):
      if (x*7+y*5)%6==0: g[y][x]='s'
  wtot=len(s)*4-1; x0=(12-wtot)//2
  for i,ch in enumerate(s):
    for dy,row in enumerate(FONT[ch]):
      for dx,c in enumerate(row):
        if c=='#': g[3+dy][x0+i*4+dx]='d'
  rect(g,x0-1,2,x0+wtot,2,'w') if False else None
  return done(g)
T['stop-14']=digits('14'); T['stop-3']=digits('3'); T['stop-1']=digits('1')
g=grid(12,12,'b'); disk(g,6,6,3.4,'o'); disk(g,6,6,2,'y'); g[3][8]='w'; g[2][9]='w'; T['stop-bedford']=done(g)

for k,v in T.items():
  ws={len(r) for r in v['rows']}; assert len(ws)==1,(k,ws)
json.dump(T,open(out,'w'),indent=1)
print(len(T),'tiles')
