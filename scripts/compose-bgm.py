#!/usr/bin/env python3
"""Reproducible, original 16-bar loop. Standard library only; no downloaded audio."""
import argparse, array, math, random, wave
from pathlib import Path
parser=argparse.ArgumentParser()
parser.add_argument('--theme',choices=['lemon','snake','plane'],default='lemon')
args=parser.parse_args()
theme=args.theme
rate=22050
bpm={'lemon':112,'snake':104,'plane':132}[theme]
beat=60/bpm
duration=64*beat
total=round(duration*rate)
mix=array.array('f',[0])*total
rng=random.Random(20261203)
tau=math.tau
def add(start,length,midi,volume,voice):
    count=int(length*rate)
    offset=round(start*rate)
    freq=440*2**((midi-69)/12)
    for i in range(count):
        t=i/rate
        attack=min(1,t/.008)
        release=min(1,(length-t)/.04)
        phase=tau*freq*t
        if voice=='bell':
            signal=(math.sin(phase)+.35*math.sin(2*phase)+.12*math.sin(3*phase))*math.exp(-t*6)
        elif voice=='pluck':
            signal=(math.sin(phase)+.2*math.sin(2*phase))*math.exp(-t*9)
        elif voice=='lead':
            signal=(math.sin(phase)+.22*math.sin(2*phase)+.1*math.sin(3*phase))*math.exp(-t*3)
        elif voice=='pad':
            signal=(math.sin(phase)+.18*math.sin(phase*1.003)+.12*math.sin(2*phase))*.48
            attack=min(1,t/.15);release=min(1,(length-t)/.2)
        else:
            signal=math.sin(phase)*math.exp(-t*4)
        mix[(offset+i)%total]+=signal*attack*release*volume
def drum(start,kind):
    length={'kick':.2,'snare':.12,'hat':.045}[kind]
    for i in range(int(length*rate)):
        t=i/rate
        env=math.exp(-t*{'kick':24,'snare':35,'hat':90}[kind])
        if kind=='kick':
            signal=math.sin(tau*(54*t+2.4*(1-math.exp(-t*28))))
        else:
            signal=rng.uniform(-1,1)*(.6 if kind=='snare' else .24)
        mix[(round(start*rate)+i)%total]+=signal*env*.1*min(1,t/.003)
progressions={
 'lemon':[(48,[60,64,67]),(43,[59,62,67]),(45,[60,64,69]),(41,[60,65,69])],
 'snake':[(50,[62,65,69]),(46,[62,65,70]),(48,[60,64,67]),(45,[61,64,69])],
 'plane':[(45,[57,60,64]),(41,[57,60,65]),(48,[55,60,64]),(43,[55,59,62])]
}
melodies={
 'lemon':[[76,79,81,79,76,72,74,76],[74,79,83,81,79,74,71,74],[76,81,84,83,81,76,79,76],[77,81,79,77,76,74,72,74]],
 'snake':[[74,77,81,77,74,72,74,69],[74,77,82,81,77,74,70,74],[72,76,79,76,72,74,76,79],[73,76,81,79,76,73,69,73]],
 'plane':[[69,76,81,79,76,72,76,79],[69,77,81,84,81,77,76,72],[67,72,76,79,84,79,76,72],[67,74,79,83,79,74,71,74]]
}
for bar in range(16):
    root,chord=progressions[theme][bar%4]
    start=bar*4*beat
    for note in chord:add(start,4*beat,note,.018,'pad')
    for n in range(8):
        note=melodies[theme][bar%4][n]
        if bar>=8 and n in [3,7]: note+=12 if theme=='plane' else -12
        add(start+n*.5*beat,.46*beat,note,.082,'lead' if theme=='plane' else 'bell' if theme=='lemon' else 'pluck')
        # Quiet echo adds space without washing out the melody.
        add(start+(n*.5+.75)*beat,.4*beat,note,.016,'pluck')
    for n in range(4):
        add(start+n*beat,.72*beat,root+(12 if n%2 else 0),.105,'bass')
        drum(start+n*beat,'kick' if n%2==0 else 'snare')
    for n in range(8):drum(start+n*.5*beat,'hat')
    if theme=='plane':
        for n in range(16):add(start+n*.25*beat,.18*beat,chord[n%3]+12,.022,'pluck')
peak=max(abs(v) for v in mix)
pcm=array.array('h',(round(max(-1,min(1,v/peak*.78))*32767) for v in mix))
out=Path(__file__).resolve().parents[1]/'assets/audio/bgm.wav'
out.parent.mkdir(parents=True,exist_ok=True)
with wave.open(str(out),'wb') as f:
    f.setnchannels(1);f.setsampwidth(2);f.setframerate(rate);f.writeframes(pcm.tobytes())
print(theme,round(duration,2),'seconds, peak',round(peak,3),out)
