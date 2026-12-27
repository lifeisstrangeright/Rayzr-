import {siteConfig as original, type IndustryId as BaseIndustry} from './siteConfig'
export {buildMailtoUrl,buildWhatsAppUrl,formatINR,type PackageId} from './siteConfig'

export type IndustryId = BaseIndustry | 'products'
const options = original.calculatorOptions
const industries: {id:IndustryId|'other',label:string}[] = [...options.industries]
if (!industries.some(option => option.id === 'products')) {
  industries.push({id:'products',label:'Product Brand / E-commerce'})
}
export const siteConfig = {...original, calculatorOptions:{...options, industries}}
