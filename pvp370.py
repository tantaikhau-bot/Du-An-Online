"""V37.0: persistent open-world PvP, isolated from story saves."""
import math
import time
import together
import pvp373

def init(c):
 pvp373.init(c)
 c.execute("""CREATE TABLE IF NOT EXISTS pvp370(uid TEXT PRIMARY KEY,hp INTEGER NOT NULL DEFAULT 100,kills INTEGER NOT NULL DEFAULT 0,death REAL NOT NULL DEFAULT 0,spawn REAL NOT NULL DEFAULT 0,seen REAL NOT NULL DEFAULT 0,next REAL NOT NULL DEFAULT 0,guard REAL NOT NULL DEFAULT 0,dodge REAL NOT NULL DEFAULT 0,stun REAL NOT NULL DEFAULT 0,rev INTEGER NOT NULL DEFAULT 0,event TEXT NOT NULL DEFAULT '',serial INTEGER NOT NULL DEFAULT 0,charge REAL NOT NULL DEFAULT 0)""")

 c.execute("CREATE TABLE IF NOT EXISTS pvp403_knife(uid TEXT PRIMARY KEY,target TEXT NOT NULL,x REAL NOT NULL,y REAL NOT NULL,arrival REAL NOT NULL,expires REAL NOT NULL,serial INTEGER NOT NULL)")
 c.execute("CREATE TABLE IF NOT EXISTS pvp403_visual(uid TEXT NOT NULL,kind TEXT NOT NULL,x REAL NOT NULL,y REAL NOT NULL,gx REAL NOT NULL,gy REAL NOT NULL,height REAL NOT NULL,at REAL NOT NULL,ends REAL NOT NULL,PRIMARY KEY(uid,kind))")
 c.execute('CREATE TABLE IF NOT EXISTS pvp402_motion(uid TEXT PRIMARY KEY,x REAL NOT NULL,y REAL NOT NULL,at REAL NOT NULL,until REAL NOT NULL DEFAULT 0)')
 # R8: migrate existing worlds without resetting HP or kills.
 columns={r[1] for r in c.execute('PRAGMA table_info(pvp370)')}
 for name,definition in [('armor','INTEGER NOT NULL DEFAULT 0'),('heal_count','INTEGER NOT NULL DEFAULT 3'),('armor_count','INTEGER NOT NULL DEFAULT 3'),('potion_next','REAL NOT NULL DEFAULT 0'),('gold_until404','REAL NOT NULL DEFAULT 0'),('disarm_until404','REAL NOT NULL DEFAULT 0'),('focus_side404',"TEXT NOT NULL DEFAULT 'left'"),('gold_target404',"TEXT NOT NULL DEFAULT ''"),('dodge_reward405','INTEGER NOT NULL DEFAULT 0'),('dodge_paid405','REAL NOT NULL DEFAULT 0')]:
  if name not in columns:c.execute('ALTER TABLE pvp370 ADD COLUMN '+name+' '+definition)
 # V37.1 visual state is separate from persistent HP and saves.
 c.execute("CREATE TABLE IF NOT EXISTS pvp371_pose(uid TEXT PRIMARY KEY,rev INTEGER NOT NULL,kind TEXT NOT NULL,at REAL NOT NULL)")
 
def motion_guard402(c,uid,x,y,now,enabled):
 # Presence remains available for social play. Untrusted motion cannot immediately participate in PvP.
 old=c.execute('SELECT x,y,at,until FROM pvp402_motion WHERE uid=?',(uid,)).fetchone()
 until=old['until'] if old else 0
 if old and enabled:
  elapsed=max(0,now-old['at'])
  dist=math.hypot((x-old['x'])/35,(y-old['y'])/14)
  if elapsed<=5 and dist>3+22*elapsed:until=max(until,now+4)
 c.execute('INSERT INTO pvp402_motion(uid,x,y,at,until) VALUES(?,?,?,?,?) ON CONFLICT(uid) DO UPDATE SET x=excluded.x,y=excluded.y,at=excluded.at,until=excluded.until',(uid,x,y,now,until))
 return until

def hook_visual403(c,uid,x,y,now,enabled,data):
 if not enabled or not isinstance(data,dict):
  c.execute("DELETE FROM pvp403_visual WHERE uid=? AND kind='hook'",(uid,))
  return
 gx,gy,height=(data.get(k) for k in ('x','y','height'))
 if not all(type(v) in (int,float) and math.isfinite(v) for v in (gx,gy,height)) or not -3710<=gx<=4690 or not -1329<=gy<=2479 or not -5<=height<=80 or math.hypot((gx-x)/35,(gy-y)/14)>24:return
 c.execute("INSERT INTO pvp403_visual VALUES(?,'hook',?,?,?,?,?,?,?) ON CONFLICT(uid,kind) DO UPDATE SET x=excluded.x,y=excluded.y,gx=excluded.gx,gy=excluded.gy,height=excluded.height,at=excluded.at,ends=excluded.ends",(uid,x,y,gx,gy,height,now,now+1.1))

def visuals403(c,players,now):
 ids=[p['id'] for p in players[:100] if not p.get('vehicle')]
 if not ids:return []
 return [dict(r) for r in c.execute("SELECT * FROM pvp403_visual WHERE ends>? AND uid IN ("+','.join('?' for _ in ids)+") ORDER BY at DESC LIMIT 24",(now,*ids))]

def heartbeat(c,uid,enabled,now,preset='m1',jump=0):
 if not enabled:
  c.execute('UPDATE pvp370 SET seen=0,guard=0,dodge=0,charge=0 WHERE uid=? AND seen!=0',(uid,))
  c.execute('DELETE FROM pvp371_pose WHERE uid=?',(uid,))
  c.execute('DELETE FROM pvp403_knife WHERE uid=?',(uid,))
  c.execute('DELETE FROM pvp403_visual WHERE uid=?',(uid,))
  pvp373.heartbeat(c,uid,False,preset,jump,0)
  return
 c.execute('INSERT OR IGNORE INTO pvp370(uid,spawn,seen) VALUES(?,?,?)',(uid,now+3,now))
 c.execute("UPDATE pvp370 SET hp=100,armor=0,heal_count=3,armor_count=3,potion_next=0,death=0,spawn=?,guard=0,dodge=0,stun=0,next=0,charge=0,gold_until404=0,disarm_until404=0,gold_target404='',rev=rev+1,serial=serial+1,event='respawn' WHERE uid=? AND hp=0 AND death<=?",(now+3,uid,now))
 c.execute('UPDATE pvp370 SET seen=? WHERE uid=?',(now,uid))
 serial=c.execute('SELECT serial FROM pvp370 WHERE uid=?',(uid,)).fetchone()[0]
 pvp373.heartbeat(c,uid,True,preset,jump,serial)

def snapshot(c,uid,now):
 r=c.execute('SELECT hp,armor,heal_count,armor_count,potion_next,kills,death,spawn,stun,rev,event,serial,charge,guard,gold_until404,disarm_until404,gold_target404,dodge_reward405 FROM pvp370 WHERE uid=? AND seen>?',(uid,now-4)).fetchone()
 if not r:return None
 return {**dict(r),'server_ms':int(now*1000),'arsenal401':True,'projectile403':True,'armor404':True,'variant401':pvp373.selected401(c,uid),'motion_blocked402':bool(c.execute('SELECT 1 FROM pvp402_motion WHERE uid=? AND until>?',(uid,now)).fetchone())}

def opponents(c,uid,players,now):
 ids=[p['id'] for p in players[:100] if not p.get('vehicle')]
 if not ids:return []
 return [dict(r) for r in c.execute('SELECT uid AS id,hp,kills FROM pvp370 WHERE seen>? AND hp>0 AND spawn<=? AND uid NOT IN (SELECT uid FROM pvp402_motion WHERE until>?) AND uid IN ('+','.join('?' for _ in ids)+')',(now-4,now,now,*ids))]

# V37.2: time windows use server receipt time, never client timestamps.
FOCUS_MIN=.30
FOCUS_MAX=4.0
FOCUS_TWO404=.95
GUARD_TIME=.60
PARRY_TIME=.28
DODGE_TIME=.42

def charging372(f,now):
 return f['charge']>0 and 0<=now-f['charge']<=FOCUS_MAX

def resolve(kind,guard,dodge,charging=False,perfect=False,ready=False):
 if dodge:return ('evaded',0)
 if kind=='focus' and guard and perfect:return ('parried',0)
 if kind=='focus' and guard:return ('guard_break',32)
 if kind=='focus' and ready:return ('clash',0)
 if kind=='light' and charging:return ('armored',0)
 if kind=='light' and guard:return ('guard_break',17)
 return ('hit',32 if kind=='focus' else 17)

def reward_dodge405(c,uid,now):
 # At most one stamina credit per actual server-confirmed dodge window.
 c.execute("UPDATE pvp370 SET dodge_reward405=dodge_reward405+1,dodge_paid405=dodge,rev=rev+1 WHERE uid=? AND dodge>? AND dodge>dodge_paid405",(uid,now))

def distance(a,b):
 return math.hypot((a['x']-b['x'])/35,(a['y']-b['y'])/14)

def fighter(c,uid,now):
 return c.execute("""SELECT f.*,p.x,p.y FROM pvp370 f JOIN presence p ON p.uid=f.uid LEFT JOIN vehicle88 v ON v.uid=f.uid WHERE f.uid=? AND f.seen>? AND p.seen>? AND p.area=0 AND (v.kind IS NULL OR v.kind='') AND f.uid NOT IN (SELECT uid FROM blocked) AND f.uid NOT IN (SELECT uid FROM pvp402_motion WHERE until>?)""",(uid,now-4,now-4,now)).fetchone()

def _action370(c,uid,d,now):
 kind=d.get('kind')
 if not isinstance(kind,str) or kind not in ('light','focus_start','focus','guard','dodge','heal','armor','equip','knife_fire','knife_hit','gold','focus_cancel'):return 400,{'error':'Đòn đánh không hợp lệ'}
 target=d.get('target','')
 if not isinstance(target,str) or len(target)>100:return 400,{'error':'Mục tiêu không hợp lệ'}
 c.execute('BEGIN IMMEDIATE')
 a=fighter(c,uid,now)
 if not a or a['hp']<=0 or a['spawn']>now or a['stun']>now:return 409,{'error':'Chưa sẵn sàng giao chiến'}
 if kind=='focus_cancel':
  c.execute("UPDATE pvp370 SET charge=0,rev=rev+1,event='idle' WHERE uid=?",(uid,))
  return 200,{'result':'focus_cancel','self':snapshot(c,uid,now)}
 if a['disarm_until404']>now and kind not in ('dodge','heal','armor'):return 409,{'error':'Đang mất vũ khí'}
 if kind=='gold':
  if a['gold_until404']<=now or a['gold_target404']!=target:return 409,{'error':'Chưa có bá thể vàng'}
  b=fighter(c,target,now)
  c.execute("UPDATE pvp370 SET gold_until404=0,gold_target404='',next=?,rev=rev+1,event='gold' WHERE uid=?",(now+.85,uid))
  if not b or b['hp']<=0 or b['spawn']>now or distance(a,b)>3.8 or together.blocked(c,uid,target):return 200,{'result':'miss','self':snapshot(c,uid,now)}
  if b['dodge']>now:
   reward_dodge405(c,target,now)
   return 200,{'result':'evaded','self':snapshot(c,uid,now)}
  damage=48;absorbed=min(b['armor'],damage);hp=max(0,b['hp']-damage+absorbed)
  c.execute("UPDATE pvp370 SET hp=?,armor=armor-?,death=?,stun=MAX(stun,?),rev=rev+1,event=? WHERE uid=?",(hp,absorbed,now+5 if hp==0 else 0,now+.45,'down' if hp==0 else 'hurt',target))
  if hp==0:c.execute('UPDATE pvp370 SET kills=kills+1 WHERE uid=?',(uid,))
  return 200,{'result':'gold','damage':damage,'self':snapshot(c,uid,now)}
 if kind=='knife_fire':
  if pvp373.selected401(c,uid)!='throwknife' or a['next']>now or a['guard']>now or a['dodge']>now:return 409,{'error':'Chưa thể phóng phi đao'}
  pending=c.execute('SELECT expires FROM pvp403_knife WHERE uid=?',(uid,)).fetchone()
  if pending and pending[0]>now:return 409,{'error':'Phi đao đang bay'}
  b=fighter(c,target,now) if target and target!=uid else None
  if not b or b['hp']<=0 or b['spawn']>now or together.blocked(c,uid,target) or distance(a,b)>8:return 409,{'error':'Mục tiêu ngoài tầm'}
  flight=max(.09,min(.44,distance(a,b)*.055))
  c.execute('INSERT OR REPLACE INTO pvp403_knife VALUES(?,?,?,?,?,?,?)',(uid,target,b['x'],b['y'],now+flight,now+flight+1.2,a['serial']))
  c.execute("INSERT OR REPLACE INTO pvp403_visual VALUES(?,'knife',?,?,?,?,?,?,?)",(uid,a['x'],a['y'],b['x'],b['y'],0,now,now+flight+1.0))
  c.execute("UPDATE pvp370 SET next=?,rev=rev+1,event='knife_fire' WHERE uid=?",(now+flight,uid))
  return 200,{'result':'knife_fire','flight_ms':round(flight*1000),'self':snapshot(c,uid,now)}
 if kind=='knife_hit':
  shot=c.execute('SELECT * FROM pvp403_knife WHERE uid=?',(uid,)).fetchone()
  if not shot or shot['serial']!=a['serial'] or shot['arrival']>now+.015 or shot['expires']<now or pvp373.selected401(c,uid)!='throwknife':return 409,{'error':'Phi đao chưa đến hoặc đã hết hạn'}
  c.execute('DELETE FROM pvp403_knife WHERE uid=?',(uid,))
  b=fighter(c,shot['target'],now)
  if target!=shot['target'] or not b or distance(shot,b)>.75:
   c.execute('UPDATE pvp370 SET next=? WHERE uid=?',(now+.55,uid))
   return 200,{'result':'miss','self':snapshot(c,uid,now)}
  kind='light'
 elif kind=='light' and pvp373.selected401(c,uid)=='throwknife':return 409,{'error':'Cần phóng phi đao trước'}
 if a['next']>now:return 409,{'error':'Đang hồi chiêu'}
 if kind=='equip':
  if charging372(a,now) or a['guard']>now or a['dodge']>now:return 409,{'error':'Chưa thể đổi vũ khí'}
  if not pvp373.equip401(c,uid,d.get('variant')):return 400,{'error':'Vũ khí không hợp lệ'}
  c.execute("UPDATE pvp370 SET next=?,rev=rev+1,event='equip' WHERE uid=?",(now+.25,uid))
  return 200,{'result':'equip','self':snapshot(c,uid,now)}
 if kind in ('heal','armor'):
  if a['potion_next']>now or charging372(a,now) or a['guard']>now or a['dodge']>now:return 409,{'error':'Chưa thể hồi phục'}
  field,count,cap,amount=('hp','heal_count',100,35) if kind=='heal' else ('armor','armor_count',50,25)
  if a[count]<=0 or a[field]>=cap:return 409,{'error':'Hết bình hoặc chỉ số đã đầy'}
  c.execute('UPDATE pvp370 SET '+field+'=MIN(?, '+field+'+?), '+count+'='+count+'-1,potion_next=?,next=?,rev=rev+1,event=? WHERE uid=?',(cap,amount,now+3,now+1,kind,uid))
  pvp373.reset(c,uid)
  return 200,{'result':kind,'self':snapshot(c,uid,now)}
 profile=pvp373.profile(c,uid)
 if kind in ('focus','focus_start') and profile[1] not in pvp373.MELEE:return 409,{'error':'Vũ khí này không hỗ trợ tụ lực cận chiến'}
 if kind=='focus_start':
  if charging372(a,now):return 409,{'error':'Đang tích lực'}
  pvp373.reset(c,uid)
  side=d.get('side') if d.get('side') in ('left','right') else 'left'
  c.execute("UPDATE pvp370 SET charge=?,next=?,guard=0,dodge=0,focus_side404=?,rev=rev+1,event='charging' WHERE uid=?",(now,now+FOCUS_MIN,side,uid))
  return 200,{'result':'charging','self':snapshot(c,uid,now)}
 if kind=='focus' and not (charging372(a,now) and now-a['charge']>=FOCUS_MIN-1e-6):return 409,{'error':'Chưa tích lực hoặc đòn đã hết hạn'}
 attack=pvp373.plan(c,uid,target,now,d.get('air') is True,d.get('side','')) if kind=='light' else None
 if kind!='light':pvp373.reset(c,uid)
 cd=attack['cd'] if attack else {'focus':1.15,'guard':.65,'dodge':.85}[kind]
 c.execute('UPDATE pvp370 SET next=?,guard=?,dodge=?,charge=0,rev=rev+1,event=? WHERE uid=?',(now+cd,now+GUARD_TIME if kind=='guard' else 0,now+DODGE_TIME if kind=='dodge' else 0,kind,uid))
 if kind in ('guard','dodge'):return 200,{'result':kind,'self':snapshot(c,uid,now)}
 b=fighter(c,target,now) if target and target!=uid else None
 selected=pvp373.selected401(c,uid)
 focus_range=profile[4] if selected else 3.2
 # Charged sword arts are bounded by the server-selected weapon and stored focus side.
 if kind=='focus':
  art=d.get('variant')
  expected={'longsword':{'left':'waveH','right':'waveV'},'chainblade':{'left':'chainCyclone','right':'chainRise'}}.get(selected,{})
  if expected.get(a['focus_side404']) and art==expected[a['focus_side404']]:
   focus_range=6.0 if selected=='longsword' else 5.0
 if not b or b['hp']<=0 or b['spawn']>now or together.blocked(c,uid,target) or distance(a,b)>(focus_range if kind=='focus' else attack['range']):
  pvp373.reset(c,uid)
  return 200,{'result':'miss','attack373':attack,'self':snapshot(c,uid,now)}
 guard=b['guard']>now
 perfect=guard and b['guard']-now>=GUARD_TIME-PARRY_TIME-1e-6
 charge=charging372(b,now)
 outcome,damage=resolve(kind,guard,b['dodge']>now,charge,perfect,charge and now-b['charge']>=FOCUS_MIN-1e-6)
 if kind=='focus' and damage and now-a['charge']>=FOCUS_TWO404 and d.get('tier',2)==2:damage=44
 if attack and damage:damage=attack['damage']
 if attack and damage:pvp373.commit_hit(c,uid,target,now,attack)
 elif attack:pvp373.reset(c,uid)
 if outcome=='evaded':
  reward_dodge405(c,target,now)
 elif outcome=='parried':
  c.execute("UPDATE pvp370 SET stun=?,next=?,disarm_until404=?,rev=rev+1,event='parried' WHERE uid=?",(now+.95,now+.95,now+1.8,uid))
  c.execute("UPDATE pvp370 SET guard=0,next=?,gold_until404=?,gold_target404=?,rev=rev+1,event='counter' WHERE uid=?",(now+.10,now+1.8,uid,target))
 elif outcome=='clash':
  c.execute("UPDATE pvp370 SET charge=0,guard=0,dodge=0,stun=?,next=?,rev=rev+1,event='clash' WHERE uid IN (?,?)",(now+.40,now+.40,uid,target))
 elif damage:
  absorbed=min(b['armor'],damage)
  hp=max(0,b['hp']-(damage-absorbed))
  c.execute('UPDATE pvp370 SET armor=armor-? WHERE uid=?',(absorbed,target))
  pvp373.reset(c,target)
  air=attack['air'] if attack and outcome=='hit' else 0
  c.execute('UPDATE pvp370 SET hp=?,death=?,guard=0,charge=0,stun=MAX(stun,?),rev=rev+1,event=? WHERE uid=?',(hp,now+5 if hp==0 else 0,now+.32 if outcome=='guard_break' and hp>0 else now+.24 if air and hp>0 else 0,'down' if hp==0 else 'guard_break' if outcome=='guard_break' else ['hurt','launch','air_hurt','slam'][air],target))
  if hp==0:c.execute("UPDATE pvp370 SET kills=kills+1,rev=rev+1,event='kill' WHERE uid=?",(uid,))
 return 200,{'result':outcome,'damage':damage,'attack373':attack,'self':snapshot(c,uid,now)}

def mark_pose371(c,uid,kind,now):
 c.execute("INSERT INTO pvp371_pose(uid,rev,kind,at) SELECT uid,rev,?,? FROM pvp370 WHERE uid=? ON CONFLICT(uid) DO UPDATE SET rev=excluded.rev,kind=excluded.kind,at=excluded.at",(kind,now,uid))

def action(c,uid,d,now):
 code,result=_action370(c,uid,d,now)
 if code!=200:return code,result
 kind=d['kind']
 if kind in ('heal','armor','equip','knife_fire','focus_cancel'):return code,result
 outcome=result['result']
 mark_pose371(c,uid,'stagger' if outcome in ('parried','clash') else 'light' if kind=='knife_hit' else 'gold' if kind=='gold' else kind,now)
 attack=result.get('attack373')
 if attack:pvp373.pose(c,uid,result['self']['rev'],attack)
 target=d.get('target','')
 if outcome=='parried':
  mark_pose371(c,target,'counter',now)
 elif outcome=='clash':
  mark_pose371(c,target,'stagger',now)
 elif outcome in ('hit','guard_break','gold'):
  victim=snapshot(c,target,now)
  if victim:mark_pose371(c,target,'down' if victim['hp']==0 else 'stagger' if outcome=='guard_break' else victim['event'],now)
 return code,result

def peer_poses371(c,players,now):
 # Only peers from the already visibility/block-filtered roster, including fallen fighters.
 ids=[p['id'] for p in players[:100] if not p.get('vehicle')]
 if not ids:return []
 sql="""SELECT f.uid AS id,f.hp,f.rev,f.serial,f.spawn,f.death,
 CASE WHEN m.rev=f.rev AND m.at>? THEN m.kind ELSE '' END AS pose,
 CASE WHEN m.rev=f.rev AND m.at>? THEN CAST(m.at*1000 AS INTEGER) ELSE 0 END AS pose_ms,
 CASE WHEN a.rev=f.rev THEN a.weapon ELSE '' END AS weapon,
 CASE WHEN a.rev=f.rev THEN a.combo ELSE 0 END AS combo,
 CASE WHEN a.rev=f.rev THEN a.air ELSE 0 END AS air,
 COALESCE(k.variant,'') AS variant,
 CASE WHEN a.rev=f.rev THEN a.side ELSE f.focus_side404 END AS side,
 f.gold_until404,f.disarm_until404
 FROM pvp370 f LEFT JOIN pvp371_pose m ON m.uid=f.uid LEFT JOIN pvp373_pose a ON a.uid=f.uid LEFT JOIN pvp373_combo k ON k.uid=f.uid
 WHERE f.seen>? AND f.uid IN ("""+','.join('?' for _ in ids)+')'
 return [dict(r) for r in c.execute(sql,(now-2.5,now-2.5,now-4,*ids))]

def handle(h,c,u,d):
 if h.path!='/api/pvp/action':return h.reply(404,{'error':'Không tìm thấy'})
 code,result=action(c,u['id'],d,time.time())
 if code==200:c.commit()
 else:c.rollback()
 return h.reply(code,result)
