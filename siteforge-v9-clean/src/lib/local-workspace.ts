const prefixes=["siteforge:recovery:v1:","siteforge:draft-versions:v1:","siteforge-developer-v1:","siteforge:planned-domain:"];
export function clearLocalWorkspace(storage:Pick<Storage,"length"|"key"|"removeItem">){
 const keys:string[]=[];
 for(let i=0;i<storage.length;i++){const k=storage.key(i);if(k&&prefixes.some(prefix=>k.startsWith(prefix)))keys.push(k);}
 for(const k of keys)storage.removeItem(k);
 return keys.length;
}
