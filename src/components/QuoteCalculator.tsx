import { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  buildWhatsAppUrl,
  formatINR,
  IndustryId,
  PackageId,
  siteConfig,
} from '../config/demoOptions';

export interface QuoteEstimatePayload {
  industry: string;
  packageId: PackageId;
  packageName: string;
  pages: number;
  booking: boolean;
  admin: boolean;
  animations: boolean;
  maintenance: boolean;
  estimatedTotal: number;
}

interface QuoteCalculatorProps {
  onApplyToContact: (quote: QuoteEstimatePayload) => void;
}

export function QuoteCalculator({ onApplyToContact }: QuoteCalculatorProps) {
  const [industry, setIndustry] = useState<IndustryId | 'other'>('restaurants');
  const [packageId, setPackageId] = useState<PackageId>('professional');
  const [pages, setPages] = useState<number>(5);
  const [booking, setBooking] = useState<boolean>(false);
  const [admin, setAdmin] = useState<boolean>(false);
  const [animations, setAnimations] = useState<boolean>(false);
  const [maintenance, setMaintenance] = useState<boolean>(false);


  const selectedPkg = useMemo(
    () => siteConfig.pricing.find((p) => p.id === packageId) ?? siteConfig.pricing[1],
    [packageId]
  );

  const calculation = useMemo(() => {
    const base = selectedPkg.price;
    const includedPages = selectedPkg.pagesIncluded;
    const extraPages = Math.max(0, pages - includedPages);
    const extraPagesCost = extraPages * siteConfig.calculatorOptions.extraPagePrice;

    const bookingCost = booking && packageId !== 'premium'
      ? siteConfig.calculatorOptions.addons.booking.price
      : 0;
    const adminCost = admin && packageId !== 'premium'
      ? siteConfig.calculatorOptions.addons.admin.price
      : 0;
    const animationsCost = animations && packageId !== 'premium'
      ? siteConfig.calculatorOptions.addons.animations.price
      : 0;

    const oneTimeTotal = base + extraPagesCost + bookingCost + adminCost + animationsCost;
    const monthlyTotal = maintenance ? siteConfig.calculatorOptions.maintenanceMonthly : 0;

    return {
      base,
      includedPages,
      extraPages,
      extraPagesCost,
      bookingCost,
      adminCost,
      animationsCost,
      oneTimeTotal,
      monthlyTotal,
    };
  }, [selectedPkg, pages, booking, admin, animations, maintenance, packageId]);

  const industryLabel =
    siteConfig.calculatorOptions.industries.find((i) => i.id === industry)?.label ?? 'Business';

  const handlePackageChange = (id: PackageId) => {
    setPackageId(id);
    setBooking(id==='premium'); setAdmin(id==='premium'); setAnimations(id==='premium');
    const pkg = siteConfig.pricing.find((p) => p.id === id);
    if (pkg) {
      setPages(pkg.pagesIncluded);
    }

  };

  const buildPayload = (): QuoteEstimatePayload => ({
    industry: industryLabel,
    packageId,
    packageName: selectedPkg.name,
    pages,
    booking,
    admin,
    animations,
    maintenance,
    estimatedTotal: calculation.oneTimeTotal,
  });

  const waQuoteUrl = useMemo(() => {
    const lines = [
      `Hi Rayzr Digital, I generated a website estimate:`,
      `- Industry: ${industryLabel}`,
      `- Package: ${selectedPkg.name} (${selectedPkg.priceFormatted})`,
      `- Pages: ${pages}`,
      `- Booking functionality: ${booking ? 'Yes' : 'No'}`,
      `- Admin dashboard: ${admin ? 'Yes' : 'No'}`,
      `- Custom animations: ${animations ? 'Yes' : 'No'}`,
      `- Optional maintenance: ${maintenance ? 'Yes (from ₹499/mo)' : 'No'}`,
      `- Estimated one-time total: ${formatINR(calculation.oneTimeTotal)}`,
      `(Subject to final scope confirmation)`,
    ];
    return buildWhatsAppUrl(lines.join('\n'));
  }, [industryLabel, selectedPkg, pages, booking, admin, animations, maintenance, calculation.oneTimeTotal]);

  const opts=siteConfig.calculatorOptions
  const extras = [
    {key:'booking',value:booking,set:setBooking},
    {key:'admin',value:admin,set:setAdmin},
    {key:'animations',value:animations,set:setAnimations}
  ] as const
  return <section id="calculator" className="wrap block">
    <p className="kicker">04 / Quote calculator</p><h2>Price your <em>project.</em></h2>
    <div className="estimate">
      <div>
        <label>Business type<select className="field" value={industry} onChange={e=>setIndustry(e.target.value as typeof industry)}>
          {opts.industries.map(o=><option key={o.id} value={o.id}>{o.label}</option>)}</select></label>
        <fieldset><legend>Website package</legend>
          {siteConfig.pricing.map(p=><button key={p.id} aria-pressed={packageId===p.id} onClick={()=>handlePackageChange(p.id)}>{p.name}</button>)}
        </fieldset>
        <label>Pages · {pages} ({calculation.includedPages} included)
          <input id="quote-pages-slider" type="range" min="1" max="12" value={pages} onChange={e=>setPages(+e.target.value)}/></label>
        {extras.map(({key,value,set})=><label className="add" key={key}><input type="checkbox" checked={value} disabled={packageId==='premium'} onChange={()=>set(!value)}/>{opts.addons[key].label}<span>{packageId==='premium'?'Included':formatINR(opts.addons[key].price)}</span></label>)}
        <label className="add"><input type="checkbox" checked={maintenance} onChange={()=>setMaintenance(!maintenance)}/>Maintenance<span>From ₹499/mo</span></label>
      </div>
      <div className="receipt">
        <h3>{selectedPkg.name} · {industryLabel}</h3>
        <p>Package <span>{selectedPkg.priceFormatted}</span></p>
        <p>{calculation.extraPages} extra pages × ₹700 <span>{formatINR(calculation.extraPagesCost)}</span></p>
        <p>Extras <span>{formatINR(calculation.bookingCost+calculation.adminCost+calculation.animationsCost)}</span></p>
        <output aria-live="polite">{formatINR(calculation.oneTimeTotal)} <small>one-time</small>{maintenance&&<small> + from ₹499/month</small>}</output>
        <small>Estimate subject to final scope. Maintenance is optional.</small>
        <div className="actions"><button className="cta" onClick={()=>onApplyToContact(buildPayload())}>Use this estimate <ArrowUpRight/></button>
        {waQuoteUrl&&<a target="_blank" rel="noreferrer" href={waQuoteUrl}>WhatsApp quote ↗</a>}</div>
      </div>
    </div>
  </section>
}
