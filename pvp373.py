"""V37.3: bounded server-owned weapon combo progression."""
import json
import math

KITS=json.loads('{"m1":["sword",[0,1,2,4]],"m2":["great",[0,3,4]],"m3":["dual",[0,1,2,3,4]],"m4":["great",[1,3,4]],"m5":["dual",[2,0,3,1,4]],"m6":["sword",[2,1,4]],"m7":["bow",[0,2,3,4]],"m8":["great",[3,2,4]],"m9":["dual",[1,0,2,4]],"m10":["staff",[0,3,4]],"f1":["sword",[0,2,1,4]],"f2":["staff",[1,2,4]],"f3":["bow",[0,1,3,4]],"f4":["staff",[2,0,4]],"f5":["sword",[1,0,3,4]],"f6":["dual",[0,2,3,1,4]],"f7":["bow",[2,1,0,4]],"f8":["staff",[3,1,4]],"f9":["dual",[3,0,2,4]],"f10":["bow",[1,3,2,4]]}')
# damage, range, cooldown; sword preserves the baseline first-hit damage.
WEAPONS={'sword':(17,2.8,.40),'great':(21,3.2,.57),'dual':(14,2.8,.34),'bow':(13,8.0,.52),'staff':(15,6.5,.50)}
MELEE={'sword','great','dual'}

def init(c):
 c.execute("CREATE TABLE IF NOT EXISTS pvp373_combo(uid TEXT PRIMARY KEY,preset TEXT NOT NULL,jump REAL NOT NULL DEFAULT 0,step INTEGER NOT NULL DEFAULT -1,last REAL NOT NULL DEFAULT 0,target TEXT NOT NULL DEFAULT '',air INTEGER NOT NULL DEFAULT 0,air_used INTEGER NOT NULL DEFAULT 0,serial INTEGER NOT NULL DEFAULT 0)")
 c.execute("CREATE TABLE IF NOT EXISTS pvp373_pose(uid TEXT PRIMARY KEY,rev INTEGER NOT NULL,weapon TEXT NOT NULL,combo INTEGER NOT NULL,air INTEGER NOT NULL)")

def heartbeat(c,uid,enabled,preset,jump,serial):
 if not enabled:
  c.execute('DELETE FROM pvp373_combo WHERE uid=?',(uid,))
  c.execute('DELETE FROM pvp373_pose WHERE uid=?',(uid,))
  return
 preset=preset if isinstance(preset,str) and preset in KITS else 'm1'
 jump=max(0,min(2,jump)) if type(jump) in (int,float) and math.isfinite(jump) else 0
 old=c.execute('SELECT preset,serial FROM pvp373_combo WHERE uid=?',(uid,)).fetchone()
 if old and (old['preset']!=preset or old['serial']!=serial):
  c.execute('DELETE FROM pvp373_combo WHERE uid=?',(uid,))
  c.execute('DELETE FROM pvp373_pose WHERE uid=?',(uid,))
 c.execute('INSERT INTO pvp373_combo(uid,preset,jump,serial) VALUES(?,?,?,?) ON CONFLICT(uid) DO UPDATE SET jump=excluded.jump,air_used=CASE WHEN excluded.jump<=.08 THEN 0 ELSE pvp373_combo.air_used END',(uid,preset,jump,serial))

def profile(c,uid):
 row=c.execute('SELECT * FROM pvp373_combo WHERE uid=?',(uid,)).fetchone()
 preset=row['preset'] if row else 'm1'
 weapon,forms=KITS[preset]
 damage,reach,cd=WEAPONS[weapon]
 return row,weapon,forms,damage,reach,cd

def plan(c,uid,target,now,air_requested):
 row,weapon,forms,damage,reach,cd=profile(c,uid)
 chain=bool(row and target and row['target']==target and 0<=now-row['last']<=1.5)
 air=0
 if air_requested and weapon in MELEE and row and row['jump']>.08 and row['air_used']<3:
  if row['air_used']==0:air=1
  elif chain and row['air']==row['air_used']:air=row['air_used']+1
 step=(row['step']+1)%len(forms) if chain and not row['air'] and not air else 0
 pose=[3,1,4][air-1] if air else forms[step]
 bonus=(2 if step==len(forms)-1 else 0) if not air else (-2,0,3)[air-1]
 return {'weapon':weapon,'step':step,'combo':pose,'air':air,'damage':damage+bonus,'range':reach,'cd':min(cd,.28) if air else cd}

def reset(c,uid):
 c.execute("UPDATE pvp373_combo SET step=-1,last=0,target='',air=0 WHERE uid=?",(uid,))

def commit_hit(c,uid,target,now,attack):
 c.execute('UPDATE pvp373_combo SET step=?,last=?,target=?,air=?,air_used=MAX(air_used,?) WHERE uid=?',(attack['step'],now,target,attack['air'],attack['air'],uid))

def pose(c,uid,rev,attack):
 c.execute('INSERT INTO pvp373_pose VALUES(?,?,?,?,?) ON CONFLICT(uid) DO UPDATE SET rev=excluded.rev,weapon=excluded.weapon,combo=excluded.combo,air=excluded.air',(uid,rev,attack['weapon'],attack['combo'],attack['air']))
