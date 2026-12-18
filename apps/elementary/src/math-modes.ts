import type { MathMode } from './routes';
export const mathModes = [
    {id:'learn',title:'Learn',description:'Learn new things'},
    {id:'explore',title:'Explore',description:'Try things out'},
    {id:'play',title:'Play',description:'Play math games'},
] as const satisfies readonly {id:MathMode;title:string;description:string}[];
