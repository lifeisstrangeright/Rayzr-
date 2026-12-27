import {
  Calendar,
  Check,
  Clock,
  Coffee,
  CreditCard,
  Flame,
  MapPin,
  Scissors,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import { dailyGrindConfig } from '../templates/configs/dailyGrindConfig';
import { emberOakConfig } from '../templates/configs/emberOakConfig';
import { ironDistrictConfig } from '../templates/configs/ironDistrictConfig';
import { maisonLuxeConfig } from '../templates/configs/maisonLuxeConfig';

interface PhoneStageScreenProps {
  projectIndex: number;
  stepIndex: number;
  alt: string;
}

const HERO_IDS = [
  'ember-and-oak',
  'the-daily-grind',
  'iron-district',
  'maison-luxe',
  'brewcrm',
] as const;

export function PhoneStageScreen({
  projectIndex,
  stepIndex,
  alt,
}: PhoneStageScreenProps) {
  if (stepIndex === 0) {
    const id = HERO_IDS[projectIndex] ?? HERO_IDS[0];
    return (
      <img
        src={`/art/${id}-phone.webp`}
        alt={alt}
        loading="eager"
        width={390}
        height={844}
      />
    );
  }

  return (
    <div className="phone-ui" aria-hidden="true">
      {projectIndex === 0 && <EmberOakScreen step={stepIndex} />}
      {projectIndex === 1 && <DailyGrindScreen step={stepIndex} />}
      {projectIndex === 2 && <IronDistrictScreen step={stepIndex} />}
      {projectIndex === 3 && <MaisonLuxeScreen step={stepIndex} />}
      {projectIndex === 4 && <BrewCrmScreen step={stepIndex} />}
    </div>
  );
}

/* ---------------- 0: EMBER & OAK (RESTAURANT) ---------------- */
function EmberOakScreen({ step }: { step: number }) {
  if (step === 1) {
    const items = emberOakConfig.menu.filter((m) =>
      ['octopus', 'lamb', 'prawns', 'burrata'].includes(m.id)
    );
    return (
      <div
        className="pui-fill"
        style={{ background: '#0B0908', color: '#F5EFE6' }}
      >
        <div className="pui-top">
          <span className="pui-brand" style={{ fontFamily: 'Georgia, serif' }}>
            Ember &amp; Oak
          </span>
          <Flame style={{ width: '6cqw', height: '6cqw', color: '#C87D55' }} />
        </div>
        <div className="pui-banner">
          <img src="/art/ember_oak_dish.webp" alt="" className="pui-img" />
          <div className="pui-scrim-dark" />
          <div className="pui-banner-copy">
            <span className="pui-eyebrow" style={{ color: '#E2A481' }}>
              EVENING MENU
            </span>
            <strong style={{ fontFamily: 'Georgia, serif', fontSize: '8cqw' }}>
              Wood Fire Plates
            </strong>
          </div>
        </div>
        <div className="pui-tabs">
          <span
            className="pui-tab"
            style={{ background: '#C87D55', color: '#0B0908' }}
          >
            Signatures
          </span>
          <span className="pui-tab pui-tab-dim">Starters</span>
          <span className="pui-tab pui-tab-dim">Wood Fire</span>
        </div>
        <div className="pui-list">
          {items.map((item) => (
            <div
              key={item.id}
              className="pui-row"
              style={{ borderColor: 'rgba(245,239,230,0.12)' }}
            >
              <div className="pui-row-main">
                <div className="pui-row-title" style={{ fontFamily: 'Georgia, serif' }}>
                  {item.name}
                </div>
                <div className="pui-row-sub" style={{ color: '#B8AEA2' }}>
                  {item.category}
                </div>
              </div>
              <span className="pui-price" style={{ color: '#E2A481' }}>
                ₹{item.price}
              </span>
            </div>
          ))}
        </div>
        <div
          className="pui-cta"
          style={{ background: '#C87D55', color: '#0B0908' }}
        >
          View Full Menu · 12 Dishes
        </div>
      </div>
    );
  }

  return (
    <div
      className="pui-fill"
      style={{ background: '#0B0908', color: '#F5EFE6' }}
    >
      <div className="pui-top">
        <span className="pui-brand" style={{ fontFamily: 'Georgia, serif' }}>
          Ember &amp; Oak
        </span>
        <span className="pui-pill" style={{ borderColor: '#C87D5566', color: '#E2A481' }}>
          Open Tonight
        </span>
      </div>
      <div className="pui-hero-card" style={{ background: '#14110F', borderColor: 'rgba(245,239,230,0.12)' }}>
        <span className="pui-eyebrow" style={{ color: '#E2A481' }}>
          TABLE ENQUIRY
        </span>
        <strong style={{ fontFamily: 'Georgia, serif', fontSize: '9.5cqw', lineHeight: 1.05 }}>
          Reserve your evening table.
        </strong>
        <div className="pui-grid2">
          <div className="pui-field" style={{ background: '#0B0908', borderColor: 'rgba(245,239,230,0.15)' }}>
            <Users style={{ width: '5cqw', height: '5cqw', color: '#C87D55' }} />
            <span>2 Guests</span>
          </div>
          <div className="pui-field" style={{ background: '#0B0908', borderColor: 'rgba(245,239,230,0.15)' }}>
            <Calendar style={{ width: '5cqw', height: '5cqw', color: '#C87D55' }} />
            <span>Tonight</span>
          </div>
        </div>
        <div className="pui-eyebrow" style={{ color: '#B8AEA2', marginTop: '2cqw' }}>
          SEATING TIME
        </div>
        <div className="pui-slots">
          <span className="pui-slot" style={{ borderColor: 'rgba(245,239,230,0.2)' }}>
            7:00 PM
          </span>
          <span
            className="pui-slot"
            style={{ background: '#C87D55', color: '#0B0908', borderColor: '#C87D55' }}
          >
            8:00 PM
          </span>
          <span className="pui-slot" style={{ borderColor: 'rgba(245,239,230,0.2)' }}>
            9:15 PM
          </span>
        </div>
        <div className="pui-field" style={{ background: '#0B0908', borderColor: 'rgba(245,239,230,0.15)' }}>
          <Flame style={{ width: '4.8cqw', height: '4.8cqw', color: '#C87D55' }} />
          <span>Main Dining Room</span>
        </div>
      </div>
      <div className="pui-info-box" style={{ background: '#14110F', borderColor: 'rgba(245,239,230,0.12)' }}>
        <div className="pui-row-sub" style={{ color: '#E2A481', fontWeight: 700 }}>
          DINING HOURS
        </div>
        <div className="pui-row-sub" style={{ color: '#B8AEA2' }}>
          Tue–Fri · 6:30 PM – 11:00 PM
        </div>
        <div className="pui-row-sub" style={{ color: '#B8AEA2' }}>
          Sat–Sun · Lunch &amp; Dinner
        </div>
      </div>
      <div
        className="pui-cta"
        style={{ background: '#C87D55', color: '#0B0908' }}
      >
        Request Table on WhatsApp
      </div>
    </div>
  );
}

/* ---------------- 1: THE DAILY GRIND (CAFÉ) ---------------- */
function DailyGrindScreen({ step }: { step: number }) {
  if (step === 1) {
    const items = dailyGrindConfig.menu.filter((m) =>
      ['pourover', 'cortado', 'cardamom-cb', 'croissant'].includes(m.id)
    );
    return (
      <div
        className="pui-fill"
        style={{ background: '#F6F0E4', color: '#10241C' }}
      >
        <div className="pui-top">
          <span className="pui-brand" style={{ fontFamily: 'Georgia, serif' }}>
            Silksong Cafe
          </span>
          <Coffee style={{ width: '5.8cqw', height: '5.8cqw', color: '#10241C' }} />
        </div>
        <div className="pui-banner">
          <img src="/art/daily_grind_pourover.webp" alt="" className="pui-img" />
          <div className="pui-scrim-green" />
          <div className="pui-banner-copy" style={{ color: '#F6F0E4' }}>
            <span className="pui-eyebrow" style={{ color: '#CFE3C5' }}>
              QR ROAST MENU
            </span>
            <strong style={{ fontFamily: 'Georgia, serif', fontSize: '8cqw' }}>
              Single-Estate Pours
            </strong>
          </div>
        </div>
        <div className="pui-tabs">
          <span
            className="pui-tab"
            style={{ background: '#10241C', color: '#F6F0E4' }}
          >
            All Brews
          </span>
          <span className="pui-tab" style={{ border: '1px solid #10241C30', color: '#10241C' }}>
            Cold
          </span>
          <span className="pui-tab" style={{ border: '1px solid #10241C30', color: '#10241C' }}>
            Bakery
          </span>
        </div>
        <div className="pui-list">
          {items.map((item) => (
            <div
              key={item.id}
              className="pui-row"
              style={{ borderColor: 'rgba(16,36,28,0.14)' }}
            >
              <div className="pui-row-main">
                <div className="pui-row-title">{item.name}</div>
                <div className="pui-row-sub" style={{ color: '#536058' }}>
                  {item.size} · {item.notes.split('·')[0]}
                </div>
              </div>
              <span className="pui-price" style={{ color: '#5C3B28' }}>
                ₹{item.price}
              </span>
            </div>
          ))}
        </div>
        <div
          className="pui-cta"
          style={{ background: '#10241C', color: '#F6F0E4' }}
        >
          Order at the Counter
        </div>
      </div>
    );
  }

  return (
    <div
      className="pui-fill"
      style={{ background: '#10241C', color: '#F6F0E4' }}
    >
      <div className="pui-top">
        <span className="pui-brand" style={{ fontFamily: 'Georgia, serif' }}>
          Silksong Cafe
        </span>
        <MapPin style={{ width: '5.5cqw', height: '5.5cqw', color: '#B9D6AA' }} />
      </div>
      <div className="pui-banner" style={{ height: '30%' }}>
        <img src="/art/daily_grind_cafe.webp" alt="" className="pui-img" />
        <div className="pui-scrim-green" />
        <div className="pui-banner-copy">
          <span className="pui-eyebrow" style={{ color: '#CFE3C5' }}>
            PLAN A VISIT
          </span>
          <strong style={{ fontFamily: 'Georgia, serif', fontSize: '8cqw' }}>
            Slow Mornings
          </strong>
        </div>
      </div>
      <div className="pui-info-box" style={{ background: '#19352A', borderColor: 'rgba(246,240,228,0.14)' }}>
        <div className="pui-eyebrow" style={{ color: '#B9D6AA' }}>
          CAFÉ HOURS
        </div>
        <div className="pui-row-title" style={{ color: '#F6F0E4' }}>
          Mon–Fri · 7:30 AM – 9:00 PM
        </div>
        <div className="pui-row-sub" style={{ color: '#C6D4CC' }}>
          Sat–Sun · 8:00 AM – 10:30 PM
        </div>
      </div>
      <div className="pui-info-box" style={{ background: '#19352A', borderColor: 'rgba(246,240,228,0.14)' }}>
        <div className="pui-eyebrow" style={{ color: '#B9D6AA' }}>
          THIS WEEKEND
        </div>
        <div className="pui-row-title" style={{ color: '#F6F0E4' }}>
          Saturday Morning Cupping
        </div>
        <div className="pui-row-sub" style={{ color: '#C6D4CC' }}>
          10:00 AM · Two single-estate tastings
        </div>
      </div>
      <div className="pui-info-box" style={{ background: '#F6F0E4', color: '#10241C', borderColor: 'transparent' }}>
        <div className="pui-row-sub" style={{ fontWeight: 700, color: '#5C3B28' }}>
          LOYALTY PREVIEW · 5 CUPS
        </div>
        <div className="pui-row-title">Free filter pour or pastry</div>
      </div>
      <div
        className="pui-cta"
        style={{ background: '#B9D6AA', color: '#10241C' }}
      >
        Open Directions &amp; RSVP
      </div>
    </div>
  );
}

/* ---------------- 2: IRON DISTRICT (GYM) ---------------- */
function IronDistrictScreen({ step }: { step: number }) {
  if (step === 1) {
    return (
      <div
        className="pui-fill"
        style={{ background: '#0A0B0D', color: '#F3F5F8' }}
      >
        <div className="pui-top">
          <span
            className="pui-brand"
            style={{ fontWeight: 900, letterSpacing: '-0.02em', textTransform: 'uppercase' }}
          >
            Iron District
          </span>
          <span className="pui-pill" style={{ background: '#C6FF3D', color: '#0A0B0D', borderColor: '#C6FF3D' }}>
            Plans
          </span>
        </div>
        <div className="pui-banner" style={{ height: '24%' }}>
          <img src="/art/iron_district_weights.webp" alt="" className="pui-img" />
          <div className="pui-scrim-dark" />
          <div className="pui-banner-copy">
            <span className="pui-eyebrow" style={{ color: '#C6FF3D' }}>
              ZERO LOCK-IN
            </span>
            <strong style={{ fontWeight: 900, textTransform: 'uppercase', fontSize: '8.2cqw' }}>
              Compare Plans
            </strong>
          </div>
        </div>
        <div className="pui-plans">
          {ironDistrictConfig.memberships.map((m) => (
            <div
              key={m.id}
              className="pui-plan"
              style={{
                background: m.highlighted ? '#171B10' : '#14161B',
                borderColor: m.highlighted ? '#C6FF3D' : 'rgba(243,245,248,0.14)',
              }}
            >
              <div className="pui-plan-head">
                <span className="pui-row-title" style={{ fontWeight: 800 }}>
                  {m.name}
                </span>
                <span
                  className="pui-price"
                  style={{ color: m.highlighted ? '#C6FF3D' : '#F3F5F8' }}
                >
                  {m.price}
                </span>
              </div>
              <div className="pui-row-sub" style={{ color: '#9AA2B2' }}>
                {m.features[0]}
              </div>
            </div>
          ))}
        </div>
        <div
          className="pui-cta"
          style={{ background: '#C6FF3D', color: '#0A0B0D', textTransform: 'uppercase' }}
        >
          Choose Your Plan
        </div>
      </div>
    );
  }

  const classes = ironDistrictConfig.schedule.slice(0, 4);
  return (
    <div
      className="pui-fill"
      style={{ background: '#0A0B0D', color: '#F3F5F8' }}
    >
      <div className="pui-top">
        <span
          className="pui-brand"
          style={{ fontWeight: 900, letterSpacing: '-0.02em', textTransform: 'uppercase' }}
        >
          Iron District
        </span>
        <Clock style={{ width: '5.5cqw', height: '5.5cqw', color: '#C6FF3D' }} />
      </div>
      <div>
        <span className="pui-eyebrow" style={{ color: '#C6FF3D' }}>
          WEEKLY TIMETABLE
        </span>
        <div style={{ fontWeight: 900, fontSize: '9cqw', textTransform: 'uppercase', lineHeight: 1 }}>
          Try a Session
        </div>
      </div>
      <div className="pui-tabs">
        <span className="pui-tab" style={{ background: '#C6FF3D', color: '#0A0B0D' }}>
          All
        </span>
        <span className="pui-tab pui-tab-dim">Strength</span>
        <span className="pui-tab pui-tab-dim">Mobility</span>
      </div>
      <div className="pui-list">
        {classes.map((c) => (
          <div
            key={c.id}
            className="pui-row"
            style={{ borderColor: 'rgba(243,245,248,0.12)' }}
          >
            <div className="pui-row-main">
              <div className="pui-row-title" style={{ fontWeight: 700 }}>
                {c.name}
              </div>
              <div className="pui-row-sub" style={{ color: '#9AA2B2' }}>
                {c.day} · {c.coach}
              </div>
            </div>
            <span className="pui-price" style={{ color: '#C6FF3D', fontSize: '4.6cqw' }}>
              {c.time}
            </span>
          </div>
        ))}
      </div>
      <div
        className="pui-cta"
        style={{ background: '#C6FF3D', color: '#0A0B0D', textTransform: 'uppercase' }}
      >
        Book Free Trial Pass
      </div>
    </div>
  );
}

/* ---------------- 3: MAISON LUXE (SALON) ---------------- */
function MaisonLuxeScreen({ step }: { step: number }) {
  if (step === 1) {
    const services = maisonLuxeConfig.services.slice(0, 2);
    const stylists = maisonLuxeConfig.stylists;
    return (
      <div
        className="pui-fill"
        style={{ background: '#FAF6F0', color: '#191715' }}
      >
        <div className="pui-top">
          <span className="pui-brand" style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic' }}>
            Maison Luxe
          </span>
          <Scissors style={{ width: '5.5cqw', height: '5.5cqw', color: '#704627' }} />
        </div>
        <div className="pui-banner" style={{ height: '25%' }}>
          <img src="/art/maison_luxe_ritual.webp" alt="" className="pui-img" />
          <div className="pui-scrim-dark" />
          <div className="pui-banner-copy">
            <span className="pui-eyebrow" style={{ color: '#E8D8BA' }}>
              THE ATELIER TEAM
            </span>
            <strong style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: '8.2cqw' }}>
              Meet Our Stylists
            </strong>
          </div>
        </div>
        <div className="pui-list">
          {stylists.map((s) => (
            <div
              key={s.name}
              className="pui-row"
              style={{ borderColor: 'rgba(25,23,21,0.14)' }}
            >
              <div className="pui-row-main">
                <div className="pui-row-title" style={{ fontFamily: 'Georgia, serif' }}>
                  {s.name.replace(' (Demo Profile)', '')}
                </div>
                <div className="pui-row-sub" style={{ color: '#61584E' }}>
                  {s.role}
                </div>
              </div>
              <Sparkles style={{ width: '4.8cqw', height: '4.8cqw', color: '#8A673E' }} />
            </div>
          ))}
        </div>
        <div className="pui-info-box" style={{ background: '#F1EAE0', borderColor: 'rgba(25,23,21,0.12)' }}>
          <div className="pui-eyebrow" style={{ color: '#704627' }}>
            POPULAR SERVICES
          </div>
          {services.map((sv) => (
            <div key={sv.id} className="pui-plan-head">
              <span className="pui-row-sub" style={{ color: '#191715', fontWeight: 600 }}>
                {sv.name}
              </span>
              <span className="pui-row-sub" style={{ color: '#704627', fontWeight: 700 }}>
                {sv.price}
              </span>
            </div>
          ))}
        </div>
        <div
          className="pui-cta"
          style={{ background: '#191715', color: '#FAF6F0' }}
        >
          View Service Menu
        </div>
      </div>
    );
  }

  return (
    <div
      className="pui-fill"
      style={{ background: '#FAF6F0', color: '#191715' }}
    >
      <div className="pui-top">
        <span className="pui-brand" style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic' }}>
          Maison Luxe
        </span>
        <span className="pui-pill" style={{ background: '#E9DBC2', color: '#36231D', borderColor: '#D9C7A7' }}>
          Booking
        </span>
      </div>
      <div
        className="pui-hero-card"
        style={{ background: '#F1EAE0', borderColor: 'rgba(25,23,21,0.14)' }}
      >
        <span className="pui-eyebrow" style={{ color: '#704627' }}>
          APPOINTMENT REQUEST
        </span>
        <strong style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: '9.5cqw', lineHeight: 1.05 }}>
          Book your ritual.
        </strong>
        <div className="pui-field" style={{ background: '#FAF6F0', borderColor: 'rgba(25,23,21,0.15)' }}>
          <Scissors style={{ width: '4.6cqw', height: '4.6cqw', color: '#704627' }} />
          <span>Signature Cut · ₹1,400</span>
        </div>
        <div className="pui-field" style={{ background: '#FAF6F0', borderColor: 'rgba(25,23,21,0.15)' }}>
          <Sparkles style={{ width: '4.6cqw', height: '4.6cqw', color: '#704627' }} />
          <span>With Ananya Verma</span>
        </div>
        <div className="pui-eyebrow" style={{ color: '#61584E', marginTop: '2cqw' }}>
          PREFERRED SLOT
        </div>
        <div className="pui-slots">
          <span className="pui-slot" style={{ borderColor: 'rgba(25,23,21,0.22)' }}>
            11:30
          </span>
          <span
            className="pui-slot"
            style={{ background: '#191715', color: '#FAF6F0', borderColor: '#191715' }}
          >
            2:00 PM
          </span>
          <span className="pui-slot" style={{ borderColor: 'rgba(25,23,21,0.22)' }}>
            5:30
          </span>
        </div>
      </div>
      <div className="pui-info-box" style={{ background: '#191715', color: '#FAF6F0', borderColor: 'transparent' }}>
        <div className="pui-eyebrow" style={{ color: '#D9C7A7' }}>
          ATELIER HOURS
        </div>
        <div className="pui-row-sub">Tue–Sun · 10:00 AM – 8:30 PM</div>
      </div>
      <div
        className="pui-cta"
        style={{ background: '#191715', color: '#FAF6F0' }}
      >
        Confirm Appointment Request
      </div>
    </div>
  );
}

/* ---------------- 4: BREWCRM (SOFTWARE) ---------------- */
function BrewCrmScreen({ step }: { step: number }) {
  if (step === 1) {
    return (
      <div
        className="pui-fill"
        style={{ background: '#0E2822', color: '#F3F8F6' }}
      >
        <div className="pui-top">
          <span className="pui-brand" style={{ fontWeight: 800 }}>
            Brew<span style={{ color: '#8CCFC3' }}>CRM</span>
          </span>
          <span className="pui-pill" style={{ background: '#8CCFC322', color: '#8CCFC3', borderColor: '#8CCFC366' }}>
            POS · #142
          </span>
        </div>
        <div className="pui-hero-card" style={{ background: '#153931', borderColor: 'rgba(140,207,195,0.22)' }}>
          <div className="pui-eyebrow" style={{ color: '#8CCFC3' }}>
            ACTIVE ORDER
          </div>
          <div className="pui-list" style={{ gap: '2.2cqw' }}>
            <div className="pui-plan-head">
              <span className="pui-row-title">2× House Flat White</span>
              <span className="pui-price" style={{ color: '#8CCFC3' }}>₹460</span>
            </div>
            <div className="pui-plan-head">
              <span className="pui-row-title">1× Almond Croissant</span>
              <span className="pui-price" style={{ color: '#8CCFC3' }}>₹210</span>
            </div>
          </div>
          <div
            className="pui-plan-head"
            style={{
              borderTop: '1px solid rgba(243,248,246,0.18)',
              paddingTop: '2.5cqw',
              marginTop: '2cqw',
            }}
          >
            <span style={{ fontWeight: 700, fontSize: '5.5cqw' }}>Total Due</span>
            <span style={{ fontWeight: 900, fontSize: '7.5cqw', color: '#8CCFC3' }}>
              ₹670
            </span>
          </div>
        </div>
        <div className="pui-eyebrow" style={{ color: '#A9CFC7' }}>
          RECORD PAYMENT
        </div>
        <div className="pui-slots">
          <span
            className="pui-slot"
            style={{ background: '#8CCFC3', color: '#0E2822', borderColor: '#8CCFC3', fontWeight: 800 }}
          >
            UPI
          </span>
          <span className="pui-slot" style={{ borderColor: 'rgba(243,248,246,0.25)' }}>
            Card
          </span>
          <span className="pui-slot" style={{ borderColor: 'rgba(243,248,246,0.25)' }}>
            Cash
          </span>
        </div>
        <div className="pui-info-box" style={{ background: '#153931', borderColor: 'rgba(140,207,195,0.2)' }}>
          <div className="pui-plan-head">
            <span className="pui-row-sub" style={{ color: '#A9CFC7' }}>
              Today’s counter sales
            </span>
            <CreditCard style={{ width: '5cqw', height: '5cqw', color: '#8CCFC3' }} />
          </div>
          <div style={{ fontWeight: 800, fontSize: '6.8cqw' }}>₹18,450</div>
        </div>
        <div
          className="pui-cta"
          style={{ background: '#8CCFC3', color: '#0E2822' }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '2cqw' }}>
            <Check style={{ width: '5cqw', height: '5cqw' }} />
            Mark Paid &amp; Print Receipt
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className="pui-fill"
      style={{ background: '#0E2822', color: '#F3F8F6' }}
    >
      <div className="pui-top">
        <span className="pui-brand" style={{ fontWeight: 800 }}>
          Brew<span style={{ color: '#8CCFC3' }}>CRM</span>
        </span>
        <Star style={{ width: '5.5cqw', height: '5.5cqw', color: '#8CCFC3' }} />
      </div>
      <div className="pui-banner" style={{ height: '24%' }}>
        <img src="/art/brewcrm_espresso_bar.webp" alt="" className="pui-img" />
        <div className="pui-scrim-green" />
        <div className="pui-banner-copy">
          <span className="pui-eyebrow" style={{ color: '#8CCFC3' }}>
            LOYALTY &amp; REGULARS
          </span>
          <strong style={{ fontWeight: 800, fontSize: '8cqw' }}>
            Reward a Regular
          </strong>
        </div>
      </div>
      <div className="pui-hero-card" style={{ background: '#153931', borderColor: 'rgba(140,207,195,0.22)' }}>
        <div className="pui-plan-head">
          <span className="pui-row-title" style={{ fontWeight: 800 }}>Aarav S.</span>
          <span className="pui-pill" style={{ background: '#8CCFC322', color: '#8CCFC3', borderColor: '#8CCFC366' }}>
            8 / 10 cups
          </span>
        </div>
        <div className="pui-stamps">
          {Array.from({ length: 10 }).map((_, idx) => (
            <span
              key={idx}
              className="pui-stamp"
              style={{
                background: idx < 8 ? '#8CCFC3' : 'rgba(243,248,246,0.12)',
                color: '#0E2822',
              }}
            >
              {idx < 8 ? '✓' : ''}
            </span>
          ))}
        </div>
        <div className="pui-row-sub" style={{ color: '#C6E3DC' }}>
          2 more visits to unlock a free cold brew
        </div>
      </div>
      <div className="pui-grid2">
        <div className="pui-info-box" style={{ background: '#153931', borderColor: 'rgba(140,207,195,0.18)' }}>
          <div className="pui-eyebrow" style={{ color: '#8CCFC3' }}>REPEAT</div>
          <div style={{ fontWeight: 900, fontSize: '7cqw' }}>64%</div>
        </div>
        <div className="pui-info-box" style={{ background: '#153931', borderColor: 'rgba(140,207,195,0.18)' }}>
          <div className="pui-eyebrow" style={{ color: '#8CCFC3' }}>REWARDS</div>
          <div style={{ fontWeight: 900, fontSize: '7cqw' }}>42</div>
        </div>
      </div>
      <div
        className="pui-cta"
        style={{ background: '#8CCFC3', color: '#0E2822' }}
      >
        + Add Loyalty Stamp
      </div>
    </div>
  );
}
