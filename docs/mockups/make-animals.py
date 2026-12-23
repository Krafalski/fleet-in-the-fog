import re
src=open('/home/claude/fog/rebuild/src/art/Creature.tsx').read()
SEALBALL='<circle cx="35.6" cy="6.6" r="2.2" fill="#B5543B" /><path d="M33.6 5.8 Q35.6 7.4 37.6 5.8" fill="none" stroke="#FBF8EF" stroke-width="0.9" /><path d="M35.6 4.4 V8.8" stroke="#E2B65A" stroke-width="0.9" />'
def jsx(s):
    s=s.replace('<SealBall />',SEALBALL).replace('<>','').replace('</>','')
    s=re.sub(r'className="[^"]*"','',s)
    for a,b in [('strokeWidth','stroke-width'),('strokeLinecap','stroke-linecap'),('strokeLinejoin','stroke-linejoin'),('fillOpacity','fill-opacity'),('strokeDasharray','stroke-dasharray')]: s=s.replace(a,b)
    return s
def get(k):
    m=re.search(r'\n  '+k+r': \(\n(.*?)\n  \),',src,re.S); return jsx(m.group(1))
old={k:get(k) for k in ['whale','beluga','octopus','seal','turtle','manta','shark']}
sea=get('seahorse'); right=re.search(r"(<g transform=\"translate\(20.3 16\).*?</g>)\s*</g>",sea).group(1)
def recolor(m,d,l): return right.replace('#D9708F',m).replace('#B24A6C',d).replace('#F6C4D1',l)
RAIN=['#E0675A','#E8B04A','#7DB36A','#5A8FD0']
new={}
# Open Sea blue whale with a rainbow spout
w=old['whale'].replace('#2E4A6B','#4F7396').replace('#9DBDB6','#C9D7E3')
w=re.sub(r'<path d="M24 9.5 V6.5.*?r="0.6" fill="#9DBDB6" />','',w)
spout=''.join(f'<path d="M{24-r} 8 A{r} {r} 0 0 1 {24+r} 8" fill="none" stroke="{c}" stroke-width="0.9" stroke-linecap="round"/>' for r,c in zip([5.4,4.5,3.6,2.7],RAIN))
spout+='<path d="M24 9.6 V7.6" stroke="#C9D7E3" stroke-width="1" stroke-linecap="round"/><circle cx="18" cy="9" r="0.6" fill="#C9D7E3"/><circle cx="30" cy="9" r="0.6" fill="#C9D7E3"/>'
grooves='<path d="M27 24.3 Q31 23.6 35.5 21.6 M26 25.6 Q30.6 25 34.6 23.4" fill="none" stroke="#9FB3C6" stroke-width="0.45" stroke-linecap="round"/><circle cx="14" cy="15" r="0.7" fill="#6E90B2"/><circle cx="18" cy="13" r="0.6" fill="#6E90B2"/><circle cx="22" cy="15.5" r="0.7" fill="#6E90B2"/><circle cx="26" cy="13" r="0.6" fill="#6E90B2"/>'
new['bluewhale']=spout+w+grooves
# Open Sea beluga: icy, blows a rainbow ring
b=old['beluga'].replace('#FBF8EF','#EEF5FA')
ring=''.join(f'<ellipse cx="25" cy="4.4" rx="{rx}" ry="{ry}" fill="none" stroke="{c}" stroke-width="0.75"/>' for rx,ry,c in zip([5,4.3,3.6,2.9],[2.2,1.85,1.5,1.15],RAIN))
ring+='<circle cx="29.6" cy="8.6" r="0.6" fill="none" stroke="#9FB3C6" stroke-width="0.4"/><circle cx="31" cy="7.2" r="0.4" fill="none" stroke="#9FB3C6" stroke-width="0.4"/>'
new['rainbowbeluga']=f'<g transform="translate(0 2)">{b}</g>'+ring
# Hammerhead
new['hammerhead']='''<path d="M7.6 19.2 L0.8 10.4 Q7.4 13.2 10.8 17.2 Z" fill="#6F7F8A"/><path d="M7.6 18.8 L1.8 26.2 Q8.2 24 11 20.6 Z" fill="#6F7F8A"/><path d="M17.5 13.6 L20.6 4.5 Q23.5 9.6 25.5 13 Z" fill="#6F7F8A"/>
<path d="M4 19 Q14 12 28 13 Q33 13.5 35.6 16.4 Q33 22 26 22.5 Q14 23 4 19 Z" fill="#6F7F8A"/><path d="M12 21 Q24 21.5 32 19 Q34 18.4 35.4 17.6 Q33 22 26 22.5 Q18 23 12 21 Z" fill="#F1E6CC"/>
<path d="M22 21.8 L19.5 27 Q24 25 26.5 22 Z" fill="#6F7F8A"/>
<path d="M34.6 17 Q34.4 10.2 36.8 9.6 Q38.8 9.6 38.4 12 L37.8 17 L38.4 22.2 Q38.8 24.6 36.8 24.4 Q34.4 23.8 34.6 17 Z" fill="#6F7F8A"/>
<circle cx="37.4" cy="10.8" r="0.75" fill="#F1E6CC"/><circle cx="37.4" cy="23.2" r="0.75" fill="#F1E6CC"/><line x1="29" y1="15" x2="29" y2="18" stroke="#A9B6BE" stroke-width="0.6" stroke-linecap="round"/><line x1="27.3" y1="15" x2="27.3" y2="18" stroke="#A9B6BE" stroke-width="0.6" stroke-linecap="round"/>'''
# Whale shark
spots=''.join(f'<circle cx="{x}" cy="{y}" r="0.6" fill="#F1E6CC"/>' for x,y in [(11,16.2),(14.5,14),(18,16),(21.5,13.4),(25,15.6),(28.5,13.2),(32,15.2),(35.5,14.4),(15,18.6),(20,19),(25,18.8),(30,18.2)])
new['whaleshark']=f'''<path d="M6.5 17.6 L1 7.5 Q4.5 11.5 8.5 15 Z" fill="#34506E"/><path d="M6.5 18 L2 26 Q5.5 23 8.5 20 Z" fill="#34506E"/><path d="M19.5 11 L22.6 5.4 Q25 8.6 26.4 10.8 Z" fill="#34506E"/>
<path d="M5 17.6 Q12 10.4 24 10.6 Q34 11 38.6 14.6 L38.8 19.6 Q34 23.6 24 24 Q12 24 5 18.6 Z" fill="#34506E"/><path d="M10 21 Q24 23.4 38.7 19 L38.8 19.6 Q34 23.6 24 24 Q15 24 10 21 Z" fill="#C9D7E3"/>
<path d="M27 22.6 L23.6 28.4 Q28.6 26.4 29.6 23.2 Z" fill="#34506E"/>{spots}<path d="M38.7 18.6 Q36 19.4 34 18.4" fill="none" stroke="#1F2A2A" stroke-width="0.6" stroke-linecap="round"/><circle cx="33.4" cy="15.6" r="0.7" fill="#F1E6CC"/>'''
# Sunfish
new['sunfish']='''<path d="M16.5 9.4 Q16.6 1.6 21.2 0.8 Q20.2 5 20.8 9 Z" fill="#7E86A6"/><path d="M16.5 22.6 Q16.6 30.4 21.2 31.2 Q20.2 27 20.8 23 Z" fill="#7E86A6"/>
<path d="M11.6 9.8 Q8.2 11.8 9.6 13.6 Q7.6 16 9.6 18.4 Q8.2 20.4 11.6 22.2 Z" fill="#7E86A6"/>
<ellipse cx="21.6" cy="16" rx="11" ry="8.4" fill="#A7B0C8"/><path d="M12 19 Q21 25 32 19.4 Q30 24 21.6 24.4 Q14 24 12 19 Z" fill="#D7DCE8"/>
<path d="M24.4 16.2 Q27 16.4 27.8 18.4 Q25.4 19.4 24 17.6 Z" fill="#7E86A6"/>
<circle cx="15" cy="14" r="0.55" fill="#C4CADB"/><circle cx="18" cy="11.6" r="0.5" fill="#C4CADB"/><circle cx="17.6" cy="17" r="0.55" fill="#C4CADB"/><circle cx="21" cy="12.6" r="0.5" fill="#C4CADB"/>
<circle cx="28" cy="13.4" r="1.5" fill="#FBF8EF"/><circle cx="28.4" cy="13.5" r="0.75" fill="#1F2A2A"/><path d="M32 15.6 Q33 16.5 32 17.4" fill="none" stroke="#1F2A2A" stroke-width="0.6" stroke-linecap="round"/>'''
# Sailfish
sspots=''.join(f'<circle cx="{x}" cy="{y}" r="0.7" fill="#2E4A6B"/>' for x,y in [(14,11),(17.5,7.4),(21.5,6),(25.2,8.4),(19,11.6),(23.6,12)])
new['sailfish']=f'''<path d="M5.5 18 L1 10.6 Q3.5 14.5 7.5 16.8 Z" fill="#34506E"/><path d="M5.5 18 L1 25.4 Q3.5 21.5 7.5 19.2 Z" fill="#34506E"/>
<path d="M9 16.6 Q10.6 6.4 16.6 3 Q24 1.4 29.6 9.6 Q30.4 13.4 28.8 15.6 Z" fill="#4C86BF"/>{sspots}
<path d="M12 16 L13.6 6.4 M16 15.6 L17.6 3.6 M20 15.4 L21.4 2.8 M24 15.4 L25.4 5 M27.4 15.5 L28.4 9.4" stroke="#3B6E9E" stroke-width="0.4"/>
<path d="M4 18 Q14 14.6 28 15.4 Q33 16 35 17.4 L40 17.6 L35 18.6 Q32 20 27 20.6 Q14 21 4 18 Z" fill="#34506E"/>
<path d="M10 19.4 Q20 20.6 33 18.8 Q32 20 27 20.6 Q16 21 10 19.4 Z" fill="#D8E2EA"/><path d="M14 17.6 Q22 17 31 17.8" fill="none" stroke="#7FB2DB" stroke-width="0.5" stroke-dasharray="1 0.8"/>
<path d="M22 20.2 L19.6 25 Q24 23.4 25 20.4 Z" fill="#34506E"/><circle cx="31.4" cy="17" r="0.75" fill="#F1E6CC"/>'''
# Glowing jellyfish
new['jellyfish']='''<circle cx="20" cy="11" r="11" fill="#F2B8F0" opacity="0.18"/><circle cx="20" cy="10.5" r="8" fill="#F2B8F0" opacity="0.25"/>
<path d="M13 14 Q11.4 17.6 13 21 T13 28 M17 14 Q15.6 18 17 22 T16.6 30 M23 14 Q24.4 18 23 22 T23.4 30 M27 14 Q28.6 17.6 27 21 T27 28" fill="none" stroke="#C98BD9" stroke-width="0.8" stroke-linecap="round"/>
<path d="M19 14 Q17.6 19 19.4 23 Q21 26.4 19.4 30 M21 14 Q22.4 19 20.8 23.4 Q19.6 26.6 21.2 29.4" fill="none" stroke="#E3A6EC" stroke-width="1.5" stroke-linecap="round"/>
<path d="M10 14 Q10 4 20 4 Q30 4 30 14 Q27.5 12.8 25 14 Q22.5 12.8 20 14 Q17.5 12.8 15 14 Q12.5 12.8 10 14 Z" fill="#C98BD9"/>
<ellipse cx="20" cy="8.4" rx="6" ry="2.8" fill="#EBC7F2" opacity="0.8"/><circle cx="14" cy="11" r="0.55" fill="#F3D6F7"/><circle cx="26" cy="11" r="0.55" fill="#F3D6F7"/>
<circle cx="17.6" cy="10.6" r="0.6" fill="#1F2A2A"/><circle cx="22.4" cy="10.6" r="0.6" fill="#1F2A2A"/><path d="M19.2 11.8 Q20 12.4 20.8 11.8" fill="none" stroke="#1F2A2A" stroke-width="0.4" stroke-linecap="round"/>'''
# Narwhal
nsp=''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#5E6B74"/>' for x,y,r in [(12,16.6,0.6),(15,14.4,0.5),(18,16.4,0.55),(21,13.6,0.5),(24,15.8,0.6),(27,13.6,0.5),(30,15.6,0.45),(9,18.6,0.5)])
new['narwhal']=f'''<path d="M34 15.2 L39.8 2 L35.8 15.8 Z" fill="#F1E6CC" stroke="#C9BC9A" stroke-width="0.3" stroke-linejoin="round"/>
<path d="M35 13 L36.6 13.4 M35.8 11 L37.3 11.4 M36.6 9 L38 9.3 M37.4 7 L38.6 7.2 M38.2 5 L39.2 5.1" stroke="#C9BC9A" stroke-width="0.4" stroke-linecap="round"/>
<path d="M7 19.5 L1.5 14 Q1 17 2.8 19.2 Q1 21.5 2 25 L8 21 Z" fill="#8A98A2"/>
<path d="M5 19 Q10 12.5 22 11.8 Q30 11 34.6 14 Q37.2 16 36 18.6 Q33 21.5 28 22.5 Q16 24.5 5 19 Z" fill="#8A98A2"/>
<path d="M9 20.6 Q20 23.6 35.6 18.4 Q33 21.5 28 22.5 Q17 24 9 20.6 Z" fill="#DCE2E5"/>{nsp}
<path d="M24.5 22.5 Q25 26.5 20.5 27.5 Q21.5 24.5 20.5 23 Z" fill="#8A98A2"/><circle cx="31.4" cy="15.6" r="0.8" fill="#1F2A2A"/><path d="M33 18.8 Q34.8 19 35.8 18" fill="none" stroke="#3E4A47" stroke-width="0.5" stroke-linecap="round"/>'''
# Anglerfish
new['anglerfish']='''<circle cx="31.4" cy="3.2" r="3.6" fill="#F6E27A" opacity="0.3"/><path d="M21 6.4 Q23 0.6 30.4 2.6" fill="none" stroke="#5B4A6B" stroke-width="0.8" stroke-linecap="round"/><circle cx="31.4" cy="3.2" r="1.4" fill="#F6E27A"/>
<path d="M8.6 16 L2 9.6 Q3.4 16 2 22.6 Z" fill="#5B4A6B"/>
<path d="M8 16 Q8 6 20 6 Q31 6 33.6 13 L28 17 L33.6 21.6 Q31 27.4 20 27.4 Q9 26.6 8 16 Z" fill="#5B4A6B"/>
<path d="M33.6 13 L28 17 L33.6 21.6 Q35 17.2 33.6 13 Z" fill="#2A2236"/>
<path d="M33.4 13.4 L32.6 15 L32 13.9 L31.2 15.6 L30.6 14.6 L29.8 16.2 M33.4 21.2 L32.6 19.6 L32 20.7 L31.2 19 L30.6 20 L29.8 18.4" fill="none" stroke="#FBF8EF" stroke-width="0.5" stroke-linejoin="round"/>
<path d="M18 21 Q15 25.6 12.6 26 Q14.6 22.6 15.6 20 Z" fill="#473a57"/><circle cx="16" cy="12" r="0.6" fill="#7A6A8C"/><circle cx="12" cy="17" r="0.55" fill="#7A6A8C"/><circle cx="20" cy="23" r="0.55" fill="#7A6A8C"/>
<circle cx="25.4" cy="11" r="1.5" fill="#FBF8EF"/><circle cx="25.8" cy="11.1" r="0.7" fill="#1F2A2A"/>'''
# Dumbo octopus
new['dumbo']='''<path d="M11 17 Q8.6 24 12 27 Q14 24.4 16 27.6 Q18 25 20 28 Q22 25 24 27.6 Q26 24.4 28 27 Q31.4 24 29 17 Z" fill="#EFB3A1"/>
<path d="M13 23 L12.4 26 M16.6 24 L16.2 27 M20 24.4 V27.4 M23.4 24 L23.8 27 M27 23 L27.6 26" stroke="#E59A86" stroke-width="0.5" stroke-linecap="round"/>
<path d="M13.4 9.6 Q7 5.6 5.6 10.4 Q8 13.2 12.8 12.6 Z" fill="#D9806C"/><path d="M26.6 9.6 Q33 5.6 34.4 10.4 Q32 13.2 27.2 12.6 Z" fill="#D9806C"/>
<path d="M11.6 18.6 Q10.6 4.6 20 4.6 Q29.4 4.6 28.4 18.6 Z" fill="#E59A86"/><ellipse cx="17" cy="8" rx="3" ry="1.4" fill="#F2BBAA" opacity="0.8"/>
<circle cx="16.6" cy="13.4" r="1.9" fill="#FBF8EF"/><circle cx="23.4" cy="13.4" r="1.9" fill="#FBF8EF"/><circle cx="17" cy="13.6" r="0.95" fill="#1F2A2A"/><circle cx="23.8" cy="13.6" r="0.95" fill="#1F2A2A"/>
<ellipse cx="14.2" cy="16" rx="1.1" ry="0.6" fill="#D9806C" opacity="0.6"/><ellipse cx="25.8" cy="16" rx="1.1" ry="0.6" fill="#D9806C" opacity="0.6"/>'''
# Leafy sea dragon
def leaf(x,y,r,s=1): return f'<path transform="translate({x} {y}) rotate({r}) scale({s})" d="M0 0 Q2.2 -1.8 4.4 0 Q2.2 1.8 0 0 Z" fill="#8FAE5A"/>'
leaves=''.join(leaf(*a) for a in [(9.6,22,150),(8.4,18.6,200),(12,17,210,0.9),(14.6,13.2,200,0.9),(15.6,15.4,330,0.8),(11.4,21,30,0.8),(17,9,250,0.8),(19.6,4.6,240,0.7),(7.6,26,160,0.8),(10.6,27.4,40,0.7)])
new['seadragon']=f'''{leaves}<path d="M9.6 29.4 Q6 26 8.6 22 Q11 19 13.6 16.6 Q16 13.4 17 10.6 Q18 8 20.6 7" fill="none" stroke="#D2A54A" stroke-width="2.6" stroke-linecap="round"/>
<path d="M9.6 29.4 Q11.4 31.4 13.2 30" fill="none" stroke="#D2A54A" stroke-width="1.4" stroke-linecap="round"/>
<path d="M10 24 L11.6 24.6 M11.6 20 L13 21 M14.2 16.6 L15.4 17.6 M16.4 12.6 L17.6 13.4" stroke="#F0CF7A" stroke-width="0.5" stroke-linecap="round"/>
<ellipse cx="21.4" cy="7" rx="2.6" ry="2" fill="#D2A54A"/><path d="M23 7.6 L31.6 9.6" stroke="#D2A54A" stroke-width="1.3" stroke-linecap="round"/><circle cx="21.8" cy="6.6" r="0.6" fill="#1F2A2A"/>
{leaf(20.4,5.4,250,0.6)}{leaf(19,8.4,140,0.6)}'''
# Baby turtle (Bay): a hatchling scampering along
new['babyturtle']='''<path d="M9.4 19.6 L6 20.6 L9.6 21.2 Z" fill="#8DAA5E"/><path d="M12.6 20.4 Q8.4 23 5.4 25.4 Q10.4 25.8 14.4 21.8 Z" fill="#8DAA5E"/>
<path d="M30 18.4 Q31.4 16.6 32.6 16.4" stroke="#8DAA5E" stroke-width="2.6" stroke-linecap="round"/><circle cx="33.6" cy="15.6" r="3.2" fill="#8DAA5E"/>
<path d="M9 21 Q11 13 20 12.4 Q28.6 12.8 31 21 Z" fill="#5E8F4E"/><path d="M9 21 H31 Q29 22.6 20 22.6 Q11 22.6 9 21 Z" fill="#E9D58F"/>
<path d="M14.6 14.6 L16 18 L20 17.4 L24 18 L25.6 14.6 M16 18 L13.6 20.8 M20 17.4 V12.6 M24 18 L26.6 20.8" fill="none" stroke="#F0D27A" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M26 21.2 Q31 22.4 34.8 25.8 Q29.6 26.2 24.6 22.4 Z" fill="#8DAA5E"/>
<circle cx="34.6" cy="14.8" r="1.2" fill="#FBF8EF"/><circle cx="34.9" cy="14.9" r="0.65" fill="#1F2A2A"/><circle cx="35.2" cy="14.5" r="0.22" fill="#FBF8EF"/><path d="M35 17.4 Q35.9 17.8 36.6 17.2" fill="none" stroke="#1F2A2A" stroke-width="0.45" stroke-linecap="round"/>
<path d="M2 27.6 Q10 26.6 20 27.4 T38 27.2" fill="none" stroke="#E3CF9E" stroke-width="1.2" stroke-linecap="round"/>'''

# --- Dec 22 round 2 tweaks ---
cols=['#E0675A','#E8963A','#E8C23A','#7DB36A','#5A8FD0','#8C6BB8']
tips=[(18.2,4.6),(20,2.4),(22.6,1.2),(25.4,1.2),(28,2.4),(29.8,4.6)]
rs=''.join(f'<path d="M24 9.6 Q{(24+x)/2+(x-24)*0.1:.1f} {y+2.6:.1f} {x} {y}" fill="none" stroke="{c}" stroke-width="0.95" stroke-linecap="round"/><circle cx="{x+(x-24)*0.12:.1f}" cy="{y-1.1:.1f}" r="0.55" fill="{c}"/>' for (x,y),c in zip(tips,cols))
new['bluewhale']=rs+w+grooves
# whale shark: a clear eye, spots kept away from it
spots=''.join(f'<circle cx="{x}" cy="{y}" r="0.6" fill="#F1E6CC"/>' for x,y in [(11,16.2),(14.5,14),(18,16),(21.5,13.4),(25,15.6),(28.5,13.2),(31.4,15),(15,18.6),(20,19),(25,18.8),(29.4,18.2)])
new['whaleshark']=new['whaleshark'].split('<circle cx="11"')[0]+spots+'<path d="M38.7 18.6 Q36 19.4 34 18.4" fill="none" stroke="#1F2A2A" stroke-width="0.6" stroke-linecap="round"/><circle cx="35.2" cy="16" r="1.1" fill="#FBF8EF"/><circle cx="35.5" cy="16.1" r="0.6" fill="#1F2A2A"/>'
# narwhal: a bit smaller, tusk forward, inside the frame
nb=new['narwhal'].split('<path d="M7 19.5',1)[1]
new['narwhal']='<path d="M28.4 14.4 L39.6 10.2 L29 16 Z" fill="#F1E6CC" stroke="#C9BC9A" stroke-width="0.3" stroke-linejoin="round"/><path d="M30.6 13.4 L31 14.8 M32.8 12.6 L33.2 13.9 M35 11.8 L35.3 12.9 M37.2 11 L37.4 11.8" stroke="#C9BC9A" stroke-width="0.4" stroke-linecap="round"/><g transform="translate(1 3.2) scale(0.8)"><path d="M7 19.5'+nb+'</g>'
# anglerfish: big head and jaw, small tapering body
new['anglerfish']='''<circle cx="33.4" cy="2.6" r="3.4" fill="#F6E27A" opacity="0.3"/><path d="M23 7 Q25.4 0.8 32.4 2.2" fill="none" stroke="#5B4A6B" stroke-width="0.8" stroke-linecap="round"/><circle cx="33.4" cy="2.6" r="1.35" fill="#F6E27A"/>
<path d="M7.4 16.4 L1.6 11.4 Q2.8 16.6 1.6 21.6 L7.8 18.8 Z" fill="#5B4A6B"/>
<path d="M6 16 Q9 10.6 17 8 Q27 5 33 9.6 Q35.4 11.6 35 14 L25.4 17.6 L36.4 19.6 Q36.4 25.4 27 27 Q15.6 27.6 8 20 Z" fill="#5B4A6B"/>
<path d="M35 14 L25.4 17.6 L36.4 19.6 Q36.6 16.4 35 14 Z" fill="#2A2236"/>
<path d="M34.4 14.3 L33.9 16.4 L33.2 14.7 L32.4 17.4 L31.6 15.4 L30.6 17.6 L29.6 16 M35.8 19.6 L35 17.6 L34.4 19.4 L33.4 17 L32.6 19.2 L31.4 17.6 L30.6 19" fill="none" stroke="#FBF8EF" stroke-width="0.5" stroke-linejoin="round"/>
<path d="M20 22.6 Q17 26.6 14.4 26.8 Q16.4 23.8 17.4 21.4 Z" fill="#473A57"/><path d="M14 10.6 Q12.4 7.4 9.6 7.6 Q11.4 9.6 11.6 12 Z" fill="#473A57"/>
<circle cx="17" cy="13" r="0.6" fill="#7A6A8C"/><circle cx="12.6" cy="17" r="0.55" fill="#7A6A8C"/><circle cx="22" cy="23.6" r="0.55" fill="#7A6A8C"/><circle cx="21" cy="11" r="0.5" fill="#7A6A8C"/>
<circle cx="28.4" cy="10.6" r="1.3" fill="#FBF8EF"/><circle cx="28.8" cy="10.7" r="0.65" fill="#1F2A2A"/>'''
# leafy sea dragon: the seahorse's body in sea-dragon gold, a long snout, leaves sticking out all over
gold=right.replace('#D9708F','#D2A54A').replace('#B24A6C','#A8761F').replace('#F6C4D1','#F0CF7A')
lv=''.join(leaf(*a) for a in [(15.4,7.2,200),(15,12,190,0.95),(14.4,17.6,170),(14,23.4,160,0.9),(14.6,27.6,130,0.85),(24.6,16.4,-20,0.9),(24.4,20,20,0.85),(21.4,24.4,40,0.8),(22.4,30.6,80,0.7),(18.6,1.8,250,0.75),(22.4,1.4,290,0.7),(17.4,25.4,200,0.7)])
new['seadragon']=lv+gold+'<path d="M26.4 9.6 L32.6 11.8" stroke="#D2A54A" stroke-width="1.3" stroke-linecap="round"/>'

# --- round 3 ---
new['whaleshark']='<g transform="translate(2 1.6) scale(0.9)">'+new['whaleshark']+'</g>'
import re as _re
gold2=_re.sub(r'<circle cx="[\d.]+" cy="[\d.]+" r="(0\.\d+|1|1\.05)" fill="#A8761F" />','',gold)
def frond(x,y,a,s=1):
    L='M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z'
    return (f'<g transform="translate({x} {y}) rotate({a}) scale({s})">'
      f'<path d="M0 0 L4.6 0" stroke="#6F8F45" stroke-width="0.5" stroke-linecap="round"/>'
      f'<path transform="translate(1.6 0) rotate(-40)" d="{L}" fill="#8FAE5A"/>'
      f'<path transform="translate(1.6 0) rotate(40)" d="{L}" fill="#8FAE5A"/>'
      f'<path transform="translate(3.4 0) rotate(-30) scale(0.85)" d="{L}" fill="#A3C26A"/>'
      f'<path transform="translate(3.4 0) rotate(30) scale(0.85)" d="{L}" fill="#A3C26A"/>'
      f'<path transform="translate(4.4 0)" d="{L}" fill="#8FAE5A"/></g>')
fr=''.join(frond(*a) for a in [(17.6,4.2,-140,0.9),(16.4,8.4,-170,1),(16.2,13.6,180,1),(15.4,19.6,165,1),(15.2,24.8,150,0.85),(21.2,2.8,-80,0.8),(23.6,15.6,-15,0.8),(22.6,20.4,25,0.85),(21.6,29.4,60,0.7)])
new['seadragon']=fr+gold2

# --- iridescent (Dec 22): shell / soap-bubble colors, not a flag ---
IRI=['#F2B8C6','#F2DC9B','#A8E0CF','#B8D8F0','#C9B8EC','#F2B8C6']
rs=''.join(f'<path d="M24 9.6 Q{(24+x)/2+(x-24)*0.1:.1f} {y+2.6:.1f} {x} {y}" fill="none" stroke="{c}" stroke-width="1.05" stroke-linecap="round"/><circle cx="{x+(x-24)*0.12:.1f}" cy="{y-1.1:.1f}" r="0.6" fill="{c}"/>' for (x,y),c in zip(tips,IRI))
rs+='<path d="M24 9.6 V3" stroke="#FFFFFF" stroke-width="0.5" stroke-linecap="round" opacity="0.8"/>'
w=_re.sub(r'<g\s*><path d="M24 9.5 V6.5.*?</g>','',w)
new['bluewhale']=rs+w+grooves
ring=''.join(f'<ellipse cx="25" cy="4.4" rx="{rx}" ry="{ry}" fill="none" stroke="{c}" stroke-width="0.8"/>' for rx,ry,c in zip([5,4.3,3.6,2.9],[2.2,1.85,1.5,1.15],['#F2B8C6','#F2DC9B','#A8E0CF','#C9B8EC']))
ring+='<path d="M21.4 3.4 Q23 2.6 24.6 2.5" fill="none" stroke="#FFFFFF" stroke-width="0.5" stroke-linecap="round"/><circle cx="29.6" cy="8.6" r="0.6" fill="none" stroke="#B8D8F0" stroke-width="0.4"/><circle cx="31" cy="7.2" r="0.4" fill="none" stroke="#C9B8EC" stroke-width="0.4"/>'
new['rainbowbeluga']=f'<g transform="translate(0 2)">{b}</g>'+ring
SH=[('Purple','#8C6BB8','#5E4689','#D9C9EE'),('Teal','#3FA39A','#2A6E68','#BFE6E1'),('Gold','#E2A93B','#A8761F','#F6DFA6'),('Blue','#4C86BF','#2E5A86','#C6DDF2')]
def svg(inner,w=120): return f'<svg viewBox="0 0 40 32" width="{w}" height="{w*0.8}">{inner}</svg>'
def card(title,inner,note='',isnew=False):
    tag='<span class="new">new</span>' if isnew else ''
    return f'<div class="card"><div class="pair"><div class="day">{svg(inner)}</div><div class="dusk">{svg(inner)}</div></div><b>{title}{tag}</b><small>{note}</small></div>'
bay=[('1 · Whale',old['whale'],'as now'),('2 · Beluga',old['beluga'],'as now'),('3 · Octopus',old['octopus'],'moved up'),('4 · Seal on the rock',old['seal'],'moved up'),('5 · Pink seahorse',right,'last row, with the walrus')]
html='''<!DOCTYPE html><html><head><meta charset="utf-8"><style>
body{font-family:-apple-system,Inter,sans-serif;background:#E7EEF0;color:#2E4A6B;margin:0;padding:20px;width:1000px}
h1{font-family:Georgia,serif;font-weight:normal;margin:0 0 4px}h2{font-family:Georgia,serif;font-weight:normal;margin:22px 0 8px;font-size:22px}
p{margin:0 0 6px;font-size:14px;color:#4b6275}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.card{background:#FBF8EF;border-radius:14px;padding:10px;box-shadow:0 1px 3px #0001;display:flex;flex-direction:column;gap:4px}
.pair{display:flex;gap:6px}.pair>div{border-radius:10px;flex:1;display:flex;justify-content:center;align-items:center}
.day{background:#DCEBEE}.dusk{background:#2B2D3A}
.pair svg{width:100%;height:auto}
b{font-size:15px}small{font-size:12px;color:#6b7f8f}.new{background:#E8833A;color:#fff;border-radius:6px;font-size:11px;padding:1px 6px;margin-left:6px;vertical-align:2px}
</style></head><body><h1>Bay & Open Sea animals · mockups</h1><p>Each animal in day (left) and dusk (right). Drawn in the game's style, 40 × 32.</p>'''
html+='<h2>Bay (5 rows)</h2><div class="grid">'+''.join(card(*c) for c in bay)+card('6? · Baby turtle',new['babyturtle'],'a hatchling scampering on the sand (spare for now)',True)+card('(old turtle, for comparison)',old['turtle'],'')+'</div>'
html+='<h2>Open Sea · new colors</h2><div class="grid">'+card('Blue whale',new['bluewhale'],'shimmering spout',True)+card('Beluga',new['rainbowbeluga'],'icy white, blows a bubble ring',True)+''.join(card(f'{n} seahorse',recolor(m,d,l),'',True) for n,m,d,l in SH)+'</div>'
html+='<h2>Open Sea · new animals</h2><div class="grid">'+card('Manta',old['manta'],'as now, Open Sea only')+card('Hammerhead',new['hammerhead'],'',True)+card('Whale shark',new['whaleshark'],'',True)+card('Sunfish (mola)',new['sunfish'],'',True)+card('Sailfish',new['sailfish'],'',True)+card('Glowing jellyfish',new['jellyfish'],'',True)+card('Narwhal',new['narwhal'],'last row, with the pink walrus',True)+'</div>'
html+='<h2>Deep-sea maybes</h2><div class="grid">'+card('Anglerfish',new['anglerfish'],'its lure glows',True)+card('Dumbo octopus',new['dumbo'],'',True)+card('Leafy sea dragon',new['seadragon'],'',True)+'</div></body></html>'
open('/tmp/mock/animals.html','w').write(html)
