/*
 * Ignis / Fire character data.
 *
 * Add a future Lua animation in `clips`, then point `resolveClip` at it.
 * No combat-engine file needs changing for a visual-only animation.
 */
(()=>{
  const roster=globalThis.ElementalArenaCharacters??={};
  const numbered=(folder,prefix,last,{first=1,pad=2,suffix='.png'}={})=>({
    folder,
    files:Array.from({length:last-first+1},(_,i)=>`${prefix}${String(i+first).padStart(pad,'0')}${suffix}`)
  });
  const isFrames=[...Array.from({length:18},(_,i)=>`is_${String(i+1).padStart(2,'0')}_nhan_vat.png`),...Array.from({length:9},(_,i)=>`is_${i+28}_nhan_vat.png`)];
  const defenseFolder='Fire_O_Defense',defenseFiles=numbered(defenseFolder,'fire_o_summon_',16).files;
  const clip=(data,fps,loop=false)=>({...data,fps,loop});

  roster.ignis={
    id:0,
    name:'Ignis',
    element:'fire',
    assetRoot:'assets/ignis/lua',
    states:{
      idle:{clip:'idle',loop:true}, portrait:{clip:'idle',loop:true}, ready:{clip:'idle',loop:true}, walk:{clip:'walk',loop:true}, run:{clip:'run',loop:true},
      jump:{clip:'jump'}, fall:{clip:'jump'}, landing:{clip:'land'}, dash:{clip:'dash'}, hit:{clip:'hit'},
      jab:{clip:'jab-1',action:'fire-jab'}, kick:{clip:'jab-3',action:'fire-kick'},
      skill:{clip:'u',action:'fireball'}, ultimate:{clip:'i',action:'inferno'}
    },
    clips:{
      idle:clip(numbered('01_Idle','idle_',13),10,true),
      walk:clip(numbered('02_Walk','walk_',12),12,true),
      run:clip(numbered('Fire_Run_Animation/Run_Loop','run_loop_',8),14,true),
      jump:clip({folder:'04_Jump= space',files:numbered('04_Jump= space','jump_',12).files.slice(1)},14),
      land:clip(numbered('05_Land','land_',8),16),
      // Lua v2 dash: preserve the authored 13-frame timing from prepare through recovery.
      dash:clip({folder:'06_Dash',canvas:{width:360,height:224,pivotX:220,pivotY:198,referenceHeight:175},files:[
        '01_prepare/fire_dodge_01_ready.png','01_prepare/fire_dodge_02_bend_knees.png','01_prepare/fire_dodge_03_crouch_launch.png',
        '02_high_speed/fire_dodge_04_push_off.png','02_high_speed/fire_dodge_05_dash_ignite.png','02_high_speed/fire_dodge_06_dash_flame_trail.png','02_high_speed/fire_dodge_07_dash_flame_arc.png',
        '03_brake/fire_dodge_08_low_slide.png','03_brake/fire_dodge_09_ground_brake.png','03_brake/fire_dodge_10_crouch_stop.png',
        '04_recover/fire_dodge_11_rise.png','04_recover/fire_dodge_12_straighten.png','04_recover/fire_dodge_13_return_idle.png'
      ],frameMs:[65,55,45,40,35,35,35,45,55,65,65,65,80]},18),
      'jab-1':clip(numbered('J_01_Dam_thang','J01_',11),18),
      'jab-2':clip(numbered('J_02_Danh_ngang','J02_',13),18),
      'jab-3':clip(numbered('J_03_Da_xoay_lua','J03_',16),18),
      'j-s':clip({folder:'Fire_JS_Guard_Break',files:[
        '01_chuan_bi/fire_js_01_ready.png','01_chuan_bi/fire_js_02_ready.png','01_chuan_bi/fire_js_03_ready.png','02_lao_nhanh/fire_js_04_dash.png','02_lao_nhanh/fire_js_05_dash.png','02_lao_nhanh/fire_js_06_dash.png','03_dap_goi_pha_thu/fire_js_07_knee_strike.png','03_dap_goi_pha_thu/fire_js_08_knee_strike.png','03_dap_goi_pha_thu/fire_js_09_knee_strike.png','03_dap_goi_pha_thu/fire_js_10_knee_strike.png','04_ha_chan/fire_js_11_descend.png','04_ha_chan/fire_js_12_descend.png','04_ha_chan/fire_js_13_descend.png','05_tiep_dat/fire_js_14_landing.png','05_tiep_dat/fire_js_15_landing.png','05_tiep_dat/fire_js_16_landing.png','05_tiep_dat/fire_js_17_landing.png','06_ve_tu_the/fire_js_18_recover.png','06_ve_tu_the/fire_js_19_recover.png','06_ve_tu_the/fire_js_20_recover.png'
      ],frameMs:[55,35,35,30,30,35,35,35,55,60,35,35,35,40,40,40,40,45,45,65]},15),
      'j-w':clip({folder:'Fire_JW_Grab_Burn',files:[
        'fire_jw_01_prepare.png','fire_jw_02_prepare.png','fire_jw_03_dash.png','fire_jw_04_dash.png','fire_jw_05_dash.png','fire_jw_06_dash.png','fire_jw_07_grab.png','fire_jw_08_grab.png','fire_jw_09_grab.png','fire_jw_10_grab.png','fire_jw_11_bind.png','fire_jw_12_bind.png','fire_jw_13_bind.png','fire_jw_14_bind.png','fire_jw_15_bind.png','fire_jw_16_burn.png','fire_jw_17_burn.png','fire_jw_18_burn.png','fire_jw_19_burn.png','fire_jw_20_release.png','fire_jw_21_release.png','fire_jw_22_release.png','fire_jw_23_release.png','fire_jw_24_recover.png','fire_jw_25_recover.png','fire_jw_26_recover.png','fire_jw_27_recover.png','fire_jw_28_recover.png','fire_jw_29_recover.png','fire_jw_30_recover.png'
      ]},16),
      defense:clip({folder:defenseFolder,files:defenseFiles},12,true),
      'defense-on':clip({folder:defenseFolder,files:defenseFiles.slice(0,7)},20),
      'defense-hold':clip({folder:defenseFolder,files:defenseFiles.slice(6,8)},3,true),
      'defense-off':clip({folder:defenseFolder,files:defenseFiles.slice(8)},20),
      u:clip(numbered('Fire_U_Magic_Missile_Pack/01_Character','fire_u_',30,{pad:3}),18),
      'u-hold':clip(numbered('Fire_Hold_U_Animation/01_character','hold_u_',24),16),
      'u-s':clip(numbered('Fire_US_Lava_Eruption/05_Character_Timeline','fire_us_character_',32),16),
      'u-w':clip({folder:'Fire_UW_Animation_Pack/01_teleport',files:[
        'uw_01_idle_start.png','uw_02_crouch_ready.png','uw_03_lean_forward.png','uw_04_charge_step.png','uw_05_teleport_crouch.png','uw_06_departure_embers.png','uw_07_teleport_streak_01.png','uw_08_teleport_streak_02.png','uw_09_teleport_streak_03.png','uw_10_reappear_burst.png','uw_11_reappear_crouch.png','uw_12_reappear_ready.png','uw_13_uppercut_crouch.png','uw_14_uppercut_charge.png','uw_15_uppercut_launch.png','uw_16_uppercut_followthrough.png','uw_17_air_dash_01.png','uw_18_air_dash_02.png','uw_19_air_punch_01.png','uw_20_air_punch_02.png','uw_21_air_punch_03.png','uw_22_air_punch_04.png','uw_23_finisher_windup.png','uw_24_fire_kick_01.png','uw_25_fire_kick_02.png','uw_26_descending.png','uw_27_landing_crouch.png','uw_28_idle_return.png'
      ]},18),
      i:clip({folder:'Fire_I_Ultimate/character',files:[
        'fire_i_01_idle.png','fire_i_02_eyes_ignite.png','fire_i_03_inhale.png','fire_i_04_deep_inhale.png','fire_i_05_circle_appear.png','fire_i_06_circle_charge.png','fire_i_07_circle_ready.png','fire_i_08_first_spark.png','fire_i_09_breath_start.png','fire_i_10_breath_expand.png','fire_i_11_breath_power.png','fire_i_12_breath_sustain_01.png','fire_i_13_breath_sustain_02.png','fire_i_14_breath_peak.png','fire_i_15_breath_decay.png','fire_i_16_breath_fade.png','fire_i_17_last_flame.png','fire_i_18_smoke_release.png','fire_i_19_circle_fade.png','fire_i_20_recover.png','fire_i_21_idle_return.png'
      ]},14),
      'i-s':clip({folder:'Fire_IS_Hoa_Cau_Thien_Giang/01_nhan_vat',files:isFrames},16),
      'i-w':clip(numbered('Fire_IW_Phan_Than','fire_iw_',24),16)
    },
    // One place for the Lua folder → player input mapping.
    // `air` means the W modifier (or using the move while airborne).
    inputs:{
      'j:down':{id:'guard-break',clip:'j-s',label:'Phá Thủ',cost:0,duration:.72},
      'j:air':{id:'grab-burn',clip:'j-w',label:'Bắt Giữ Thiêu Đốt',cost:0,duration:.82},
      'u:none':{id:'magic-missile',clip:'u',label:'Hỏa Tiễn',cost:16,duration:.54},
      'u:down':{id:'lava-eruption',clip:'u-s',label:'Dung Nham Bùng Nổ',cost:24,duration:.72},
      'u:air':{id:'teleport-combo',clip:'u-w',label:'Hỏa Ảnh Truy Kích',cost:22,duration:.62},
      'u:guard':{id:'fire-defense',clip:'defense',label:'Hỏa Giáp',cost:28,duration:.55},
      'i:none':{id:'fire-ultimate',clip:'i',label:'Bão Hỏa Diệm',cost:40,duration:.82},
      'i:down':{id:'celestial-fireball',clip:'i-s',label:'Hỏa Cầu Thiên Giáng',cost:24,duration:.78},
      'i:air':{id:'fire-clone',clip:'i-w',label:'Phân Thân Hỏa Ảnh',cost:22,duration:.70}
    },
    // All names below correspond exactly to the folder names in Lua.
    // `visualClip` is assigned by the input adapter in index.html.
    resolveClip(fighter,pose){
      if(fighter?.id===0&&fighter.ignisShieldClosing)return 'defense-off';
      if(fighter?.id===0&&fighter.guard)return fighter.ignisShieldRaised?'defense-hold':'defense-on';
      if(fighter?.visualClip&&fighter.lock>0)return fighter.visualClip;
      if(pose==='guard'||pose==='crouch')return 'defense';
      if(pose==='j')return `jab-${Math.max(1,Math.min(3,fighter?.meleeVariant||fighter?.seq||1))}`;
      if(pose==='k')return 'jab-3';
      return this.states[pose]?.clip||pose;
    }
  };
})();
