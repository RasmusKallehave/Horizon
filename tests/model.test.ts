import {describe,it,expect} from 'vitest';
import {initialState,loadState,toggleId,enabledStories,rankStories,safeUrl} from '../src/model';
import {stories,initialSources,defaults} from '../src/data';
import worker from '../worker/index';
describe('Horizon core',()=>{
 it('loads defaults for missing or corrupt storage',()=>{expect(loadState(null)).toEqual(initialState);expect(loadState('{')).toEqual(initialState)});
 it('preserves preferences and bookmarks',()=>{expect(loadState(JSON.stringify({...initialState,theme:'dark',saved:['housing'],preferences:{global:20}}))).toMatchObject({theme:'dark',saved:['housing'],preferences:{...defaults,global:20}})});
 it('toggles bookmarks without duplicates',()=>{expect(toggleId(toggleId([],'x'),'x')).toEqual([])});
 it('honors source switches',()=>{expect(enabledStories(stories,initialSources.map(s=>({...s,enabled:false})))).toEqual([])});
 it('ranks deterministically and changes priority with preferences',()=>{const ranked=rankStories(stories,initialSources,{...defaults,global:100,progressive:0});expect(ranked[0].underreported).toBe(true);expect(ranked.length).toBe(stories.length);expect(stories[0].id).toBe('housing')});
 it('requires safe HTTPS links',()=>{expect(safeUrl('javascript:alert(1)')).toBeNull();expect(safeUrl('https://user:pass@example.com')).toBeNull();expect(safeUrl('https://example.com')).toBe('https://example.com/')});
 it('reports demo mode rather than inventing live news',async()=>{const env={ASSETS:{} as Fetcher};const r=await worker.fetch(new Request('https://example.com/api/health'),env);expect(await r.json()).toMatchObject({mode:'demo',liveIngestion:false});const a=await worker.fetch(new Request('https://example.com/api/articles'),env);expect(await a.json()).toMatchObject({items:[]});const bad=await worker.fetch(new Request('https://example.com/api/health',{method:'POST'}),env);expect(bad.status).toBe(405)});
});
