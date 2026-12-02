import sqlite3
import unittest
import pvp370 as p

class PvPTests(unittest.TestCase):
 def setUp(self):
  self.c=sqlite3.connect(':memory:');self.c.row_factory=sqlite3.Row
  self.c.executescript('CREATE TABLE presence(uid TEXT PRIMARY KEY,x REAL,y REAL,area INTEGER,seen REAL);CREATE TABLE vehicle88(uid TEXT PRIMARY KEY,kind TEXT);CREATE TABLE blocked(uid TEXT PRIMARY KEY);CREATE TABLE ww_blocks(owner TEXT,target TEXT);')
  p.init(self.c)
  self.beat(100)
 def tearDown(self):self.c.close()
 def beat(self,t,x=35,enabled=True):
  for uid,pos in [('a',0),('b',x)]:
   self.c.execute('INSERT OR REPLACE INTO presence VALUES(?,?,0,0,?)',(uid,pos,t))
   p.heartbeat(self.c,uid,enabled,t)
  self.c.commit()
 def act(self,uid,kind,t,target=''):
  code,r=p.action(self.c,uid,{'kind':kind,'target':target,'damage':9999},t)
  self.c.commit() if code==200 else self.c.rollback()
  return code,r
 def test_damage_cooldown_and_respawn(self):
  self.assertEqual(self.act('a','light',101,'b')[0],409)
  self.beat(104)
  self.assertEqual(self.act('a','light',104,'b')[1]['damage'],17)
  self.assertEqual(self.act('a','light',104.1,'b')[0],409)
  self.assertEqual(p.snapshot(self.c,'b',104)['hp'],83)
  for t in [104.5,105,105.5,106,106.5]:self.act('a','light',t,'b')
  self.assertEqual(p.snapshot(self.c,'b',106.5)['hp'],0)
  self.assertEqual(p.snapshot(self.c,'a',106.5)['kills'],1)
  self.beat(109);self.assertEqual(p.snapshot(self.c,'b',109)['hp'],0)
  self.beat(112);self.assertEqual(p.snapshot(self.c,'b',112)['hp'],100)
  self.assertEqual(self.act('a','light',112,'b')[1]['result'],'miss')
 def test_focus_parry_and_armor(self):
  self.beat(104)
  self.assertEqual(self.act('a','focus',104,'b')[0],409)
  self.assertEqual(self.act('a','focus_start',104)[1]['result'],'charging')
  self.assertEqual(self.act('b','light',104.1,'a')[1]['result'],'armored')
  self.assertEqual(self.act('b','guard',104.6)[1]['result'],'guard')
  self.assertEqual(self.act('a','focus',104.7,'b')[1]['result'],'parried')
  self.assertEqual(self.act('a','light',104.8,'b')[0],409)
 def test_remote_pose_revision_and_expiry(self):
  self.beat(104)
  self.assertEqual(self.act('a','light',104,'b')[0],200)
  rows={r['id']:r for r in p.peer_poses371(self.c,[{'id':'a'},{'id':'b'}],104.1)}
  self.assertEqual(rows['a']['pose'],'light')
  self.assertEqual(rows['b']['pose'],'hurt')
  self.assertEqual(rows['b']['hp'],83)
  self.assertEqual(rows['a']['pose_ms'],104000)
  self.assertEqual(self.act('a','light',104.1,'b')[0],409)
  self.assertEqual(p.peer_poses371(self.c,[{'id':'a'}],104.2)[0]['rev'],rows['a']['rev'])
  self.beat(107)
  self.assertEqual(p.peer_poses371(self.c,[{'id':'a'}],107)[0]['pose'],'')
  self.assertEqual(p.peer_poses371(self.c,[{'id':'a','vehicle':'horse'}],107),[])
  self.beat(108,enabled=False)
  self.assertEqual(p.peer_poses371(self.c,[{'id':'a'}],108),[])
 def test_remote_pose_defense_and_respawn(self):
  self.beat(104)
  self.assertEqual(self.act('a','focus_start',104)[0],200)
  self.assertEqual(p.peer_poses371(self.c,[{'id':'a'}],104.1)[0]['pose'],'focus_start')
  self.assertEqual(self.act('b','guard',104.6)[0],200)
  self.assertEqual(self.act('a','focus',104.7,'b')[1]['result'],'parried')
  rows={r['id']:r for r in p.peer_poses371(self.c,[{'id':'a'},{'id':'b'}],104.8)}
  self.assertEqual(rows['a']['pose'],'stagger')
  self.assertEqual(rows['b']['pose'],'counter')
  self.beat(106)
  for t in [106,106.5,107,107.5,108,108.5]:self.assertEqual(self.act('b','light',t,'a')[0],200)
  row=p.peer_poses371(self.c,[{'id':'a'}],108.5)[0]
  self.assertEqual((row['hp'],row['pose']),(0,'down'))
  self.beat(114)
  row=p.peer_poses371(self.c,[{'id':'a'}],114)[0]
  self.assertEqual((row['hp'],row['pose'],row['serial']),(100,'',1))
 def test_focus_requires_real_charge_and_cannot_refresh(self):
  self.beat(104)
  self.assertEqual(self.act('a','focus_start',104)[0],200)
  self.assertEqual(self.act('a','focus',104.15,'b')[0],409)
  self.assertEqual(self.act('a','focus_start',104.4)[0],409)
  self.assertEqual(self.act('a','focus',104.45,'b')[1]['damage'],32)
 def test_late_guard_and_light_break(self):
  self.beat(104)
  self.act('a','focus_start',104)
  self.act('b','guard',104.1)
  self.assertEqual(self.act('a','focus',104.5,'b')[1]['result'],'guard_break')
  self.assertEqual(p.snapshot(self.c,'b',104.5)['hp'],68)
  self.assertEqual(self.act('b','light',104.8,'a')[0],409)
  self.beat(106)
  self.act('b','guard',106)
  self.assertEqual(self.act('a','light',106.1,'b')[1]['result'],'guard_break')
  self.assertEqual(p.snapshot(self.c,'b',106.1)['hp'],51)
 def test_focus_clash_and_dodge_priority(self):
  self.beat(104)
  self.act('a','focus_start',104)
  self.act('b','focus_start',104.05)
  self.assertEqual(self.act('a','focus',104.4,'b')[1]['result'],'clash')
  self.assertEqual(p.snapshot(self.c,'a',104.4)['hp'],100)
  self.assertEqual(p.snapshot(self.c,'b',104.4)['hp'],100)
  self.assertEqual(self.act('b','focus',104.45,'a')[0],409)
  self.beat(106)
  self.act('a','focus_start',106)
  self.act('b','dodge',106.3)
  self.assertEqual(self.act('a','focus',106.4,'b')[1]['result'],'evaded')
 def test_parry_opens_counter_window(self):
  self.beat(104)
  self.act('a','focus_start',104)
  self.act('b','guard',104.3)
  self.assertEqual(self.act('a','focus',104.4,'b')[1]['result'],'parried')
  self.assertEqual(self.act('b','light',104.55,'a')[1]['result'],'hit')
 def test_weapon_profiles_and_combo_pose(self):
  self.beat(104)
  p.heartbeat(self.c,'a',True,104,'m3',0);self.c.commit()
  r=self.act('a','light',104,'b')[1]
  self.assertEqual((r['damage'],r['attack373']['weapon'],r['attack373']['combo']),(14,'dual',0))
  r=self.act('a','light',104.4,'b')[1]
  self.assertEqual(r['attack373']['combo'],1)
  row=p.peer_poses371(self.c,[{'id':'a'}],104.4)[0]
  self.assertEqual((row['weapon'],row['combo'],row['air']),('dual',1,0))
  self.act('a','light',104.8,'')
  self.assertEqual(self.act('a','light',105.2,'b')[1]['attack373']['combo'],0)
 def test_air_chain_requires_jump_and_stops_after_three(self):
  self.beat(104)
  def air(t):
   code,r=p.action(self.c,'a',{'kind':'light','target':'b','air':True,'damage':999},t)
   self.c.commit() if code==200 else self.c.rollback()
   return code,r
  self.assertEqual(air(104)[1]['attack373']['air'],0)
  p.heartbeat(self.c,'a',True,104.5,'m1',.7);self.c.commit()
  self.assertEqual(air(104.5)[1]['attack373']['air'],1)
  self.assertEqual(p.snapshot(self.c,'b',104.5)['event'],'launch')
  self.assertEqual(air(105)[1]['attack373']['air'],2)
  self.assertEqual(air(105.5)[1]['attack373']['air'],3)
  self.assertEqual(air(106)[1]['attack373']['air'],0)
  self.assertEqual(air(106.5)[1]['attack373']['air'],0)
 def test_ranged_profile_cannot_focus_or_air(self):
  self.beat(104,210)
  p.heartbeat(self.c,'a',True,104,'m7',.8);self.c.commit()
  self.assertEqual(self.act('a','focus_start',104)[0],409)
  code,r=p.action(self.c,'a',{'kind':'light','target':'b','air':True},104)
  self.c.commit()
  self.assertEqual((code,r['damage'],r['attack373']['air']),(200,13,0))
 def test_range_dodge_block_and_optout(self):
  self.beat(104,350);self.assertEqual(self.act('a','light',104,'b')[1]['result'],'miss')
  self.beat(105);self.act('b','dodge',105);self.assertEqual(self.act('a','light',105.1,'b')[1]['result'],'evaded')
  self.c.execute("INSERT INTO ww_blocks VALUES('b','a')");self.c.commit()
  self.assertEqual(self.act('a','light',106,'b')[1]['result'],'miss')
  self.beat(107,enabled=False);self.assertEqual(self.act('a','light',107,'b')[0],409)

 def test_recovery_armor_and_inventory388(self):
  self.beat(104)
  self.assertEqual(self.act('b','heal',104)[0],409)
  self.assertEqual(self.act('b','armor',104)[0],200)
  self.assertEqual(p.snapshot(self.c,'b',104)['armor'],25)
  self.assertEqual(p.snapshot(self.c,'b',104)['armor_count'],2)
  self.assertEqual(self.act('b','armor',104.1)[0],409)
  self.assertEqual(self.act('a','light',104.2,'b')[0],200)
  state=p.snapshot(self.c,'b',104.2)
  self.assertEqual((state['hp'],state['armor']),(100,8))
  self.assertEqual(self.act('a','light',104.8,'b')[0],200)
  state=p.snapshot(self.c,'b',104.8)
  self.assertLess(state['hp'],100)
  self.assertEqual(state['armor'],0)
  self.beat(108)
  self.assertEqual(self.act('b','heal',108)[0],200)
  self.assertEqual(p.snapshot(self.c,'b',108)['hp'],100)
  self.assertEqual(p.snapshot(self.c,'b',108)['heal_count'],2)
  self.assertEqual(self.act('b','heal',108.1)[0],409)
  p.init(self.c)
  self.assertEqual(p.snapshot(self.c,'b',108)['heal_count'],2)

 def test_arsenal401_allowlist_and_server_combo(self):
  for variant,profile in p.pvp373.ARSENAL401.items():
   with self.subTest(variant=variant):
    self.c.execute('DELETE FROM pvp370');self.c.execute('DELETE FROM pvp373_combo');self.c.commit()
    self.beat(100);self.beat(104)
    def action(kind,t,**extra):
     code,out=p.action(self.c,'a',{'kind':kind,'target':'b','damage':9999,**extra},t)
     self.c.commit() if code==200 else self.c.rollback()
     return code,out
    self.assertEqual(action('equip',104,variant='invalid')[0],400)
    self.assertEqual(action('equip',104,variant=variant)[0],200)
    self.assertEqual(p.snapshot(self.c,'a',104)['variant401'],variant)
    self.assertEqual(action('light',104.1,side='left')[0],409)
    for i,side in enumerate(('left','left','right')):
     t=104.5+i*.7
     if variant=='throwknife':
      self.assertEqual(action('knife_fire',t,side=side)[0],200)
      code,out=action('knife_hit',t+.12,side=side,variant='invalid')
     else:code,out=action('light',t,side=side,variant='invalid')
     self.assertEqual(code,200)
     self.assertEqual(out['attack373']['variant'],variant)
     self.assertEqual(out['attack373']['combo'],profile[2 if side=='right' else 1][1 if i==1 else 0])
     self.assertEqual(out['damage'],profile[3])
    self.assertEqual(p.peer_poses371(self.c,[{'id':'a'}],106)[0]['variant'],variant)

 def test_motion_guard402_two_players(self):
  self.beat(104)
  self.assertEqual(p.motion_guard402(self.c,'a',0,0,104,True),0)
  self.assertEqual(p.motion_guard402(self.c,'a',35,0,104.5,True),0)
  self.assertEqual(p.motion_guard402(self.c,'a',3500,0,105,True),109)
  self.assertEqual(p.motion_guard402(self.c,'b',35,0,105,True),0)
  self.beat(105)
  self.assertTrue(p.snapshot(self.c,'a',105)['motion_blocked402'])
  self.assertEqual(self.act('a','light',105,'b')[0],409)
  self.assertEqual(self.act('b','light',105,'a')[1]['result'],'miss')
  self.assertEqual([r['id'] for r in p.opponents(self.c,'b',[{'id':'a'}],105)],[])
  self.beat(110)
  self.assertFalse(p.snapshot(self.c,'a',110)['motion_blocked402'])
  self.assertEqual(self.act('a','light',110,'b')[1]['result'],'hit')

 def test_knife403_authoritative_timing(self):
  self.beat(104)
  def act(kind,t,**d):
   code,out=p.action(self.c,'a',{'kind':kind,'target':'b','damage':9999,**d},t)
   self.c.commit() if code==200 else self.c.rollback()
   return code,out
  self.assertEqual(act('equip',104,variant='throwknife')[0],200)
  self.assertEqual(act('light',104.3)[0],409)
  self.assertEqual(act('knife_fire',104.4)[0],200)
  self.assertEqual(act('knife_hit',104.41)[0],409)
  self.assertEqual(act('knife_hit',104.51)[1]['damage'],13)
  self.assertEqual(act('knife_hit',104.8)[0],409)
  self.assertEqual(p.snapshot(self.c,'b',104.8)['hp'],87)
  self.assertEqual(act('knife_fire',105.2)[0],200)
  self.beat(105.3,105)
  self.assertEqual(act('knife_hit',105.4)[1]['result'],'miss')
  self.assertEqual(p.snapshot(self.c,'b',105.4)['hp'],87)
  p.hook_visual403(self.c,'a',0,0,105.5,True,{'x':35,'y':0,'height':2})
  self.assertTrue(any(r['kind']=='hook' for r in p.visuals403(self.c,[{'id':'a'}],105.6)))
  self.assertFalse(any(r['kind']=='hook' for r in p.visuals403(self.c,[{'id':'a'}],107)))

 def test_armor404_charge_parry_gold(self):
  self.beat(104)
  def act(uid,kind,t,**d):
   code,out=p.action(self.c,uid,{'kind':kind,'target':'b' if uid=='a' else 'a',**d},t)
   self.c.commit() if code==200 else self.c.rollback()
   return code,out
  self.assertEqual(act('b','gold',104)[0],409)
  self.assertEqual(act('a','focus_start',104,side='right')[0],200)
  self.assertEqual(act('a','focus',104.1,tier=2)[0],409)
  self.assertEqual(act('b','guard',104.9)[0],200)
  self.assertEqual(act('a','focus',105,tier=2)[1]['result'],'parried')
  self.assertGreater(p.snapshot(self.c,'a',105)['disarm_until404'],105)
  self.assertEqual(p.snapshot(self.c,'b',105)['gold_target404'],'a')
  self.assertEqual(act('a','light',105.1)[0],409)
  self.assertEqual(act('b','gold',105.2)[1]['damage'],48)
  self.assertEqual(act('b','gold',105.3)[0],409)
  self.beat(108)
  self.assertEqual(act('a','focus_start',108,side='left')[0],200)
  self.assertEqual(act('a','focus',109,tier=2)[1]['damage'],44)

 def test_dash_stamina_reward_once_per_confirmed_dodge(self):
  self.beat(104)
  self.assertEqual(self.act('b','dodge',104)[0],200)
  self.assertEqual(p.snapshot(self.c,'b',104)['dodge_reward405'],0)
  self.assertEqual(self.act('a','light',104.1,'b')[1]['result'],'evaded')
  self.assertEqual(p.snapshot(self.c,'b',104.1)['dodge_reward405'],1)
  p.reward_dodge405(self.c,'b',104.2)
  self.c.commit()
  self.assertEqual(p.snapshot(self.c,'b',104.2)['dodge_reward405'],1)
  self.assertEqual(self.act('b','dodge',105.0)[0],200)
  self.assertEqual(self.act('a','light',105.1,'b')[1]['result'],'evaded')
  self.assertEqual(p.snapshot(self.c,'b',105.1)['dodge_reward405'],2)
  p.reward_dodge405(self.c,'b',106)
  self.c.commit()
  self.assertEqual(p.snapshot(self.c,'b',106)['dodge_reward405'],2)

if __name__=='__main__':unittest.main(verbosity=2)
