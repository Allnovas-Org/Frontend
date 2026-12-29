import {useEffect,useState} from "react";
import {liveWorkflow,type LiveProject,type LiveApplication,type WorkflowPage} from "./liveWorkflow";
export const label=(v:string)=>v.replace(/_/g," ").replace(/^./,c=>c.toUpperCase());
export const date=(v?:string)=>v?new Date(v).toLocaleDateString():"—";
export const money=(v:string|number|null,c?:string)=>v==null?"—":`${c||""} ${Number(v).toLocaleString()}`;
export function useWorkflowPage<T extends LiveProject|LiveApplication>(kind:"projects"|"students"|"freelancers",page:number,query:string,status:string){
 const [state,setState]=useState<{key:string;rows:T[];count:number|null;loading:boolean;error:string}>({key:"",rows:[],count:null,loading:true,error:""});
 const key=JSON.stringify([kind,page,query,status]);
 useEffect(()=>{const c=new AbortController();setState({key,rows:[],count:null,loading:true,error:""});const timer=setTimeout(()=>{const req=kind==="projects"?liveWorkflow.projects(page,query,status==="All"?"":status,c.signal):liveWorkflow.applications(kind,page,query,status==="All"?"":status,c.signal);req.then(v=>{if(!c.signal.aborted)setState({key,rows:v.results as T[],count:v.count,loading:false,error:""})}).catch(e=>{if(!c.signal.aborted)setState({key,rows:[],count:null,loading:false,error:String(e)})})},250);return ()=>{clearTimeout(timer);c.abort()}},[key,kind,page,query,status]);
 return state.key===key?state:{rows:[] as T[],count:null,loading:true,error:""};
}
