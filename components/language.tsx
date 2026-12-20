'use client';
import {createContext,useContext,useEffect,useState} from 'react';
const Context=createContext({hi:true,t:(a:string,b:string)=>a,toggle:()=>{}});
export function LanguageProvider({children}:{children:React.ReactNode}){const [hi,H]=useState(true);useEffect(()=>{H(localStorage.getItem('boutique-language')!=='en')},[]);useEffect(()=>{document.documentElement.lang=hi?'hi':'en'},[hi]);return <Context.Provider value={{hi,t:(a,b)=>hi?a:b,toggle:()=>{localStorage.setItem('boutique-language',hi?'en':'hi');H(!hi)}}}>{children}</Context.Provider>}
export const useLanguage=()=>useContext(Context);
