export type PublicationSummary={project_id:string;slug:string;is_live:boolean;published_at:string};
export type ProjectSummary={id:string;updated_at:string};
export type ProjectState="draft"|"published"|"changes"|"unknown";
export function projectState(project:ProjectSummary,publication:PublicationSummary|undefined,unavailable=false):ProjectState{
 if(unavailable)return "unknown";
 if(!publication?.is_live)return "draft";
 const draft=Date.parse(project.updated_at),live=Date.parse(publication.published_at);
 return Number.isFinite(draft)&&Number.isFinite(live)&&draft>live?"changes":"published";
}
export const stateLabel:Record<ProjectState,string>={draft:"Private draft",published:"Published",changes:"Unpublished changes",unknown:"Publication status unavailable"};
