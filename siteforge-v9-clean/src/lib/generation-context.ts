import { z } from "zod";
export const instructionHistorySchema=z.array(z.string().trim().min(1).max(600)).max(6);
export function historyWith(previous:string[],instruction:string){return [...previous,instruction.trim().slice(0,600)].filter(Boolean).slice(-6);}
