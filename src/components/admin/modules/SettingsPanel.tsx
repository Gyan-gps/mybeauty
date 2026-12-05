'use client';

import { useEffect, useState, type FormEvent } from 'react';
import type { SalonSettings } from '@/lib/types';
import { useAdmin } from '../AdminDataProvider';
import { ContentImageField } from '../ImageFields';
import { PageHeading } from '../ui';

type Tab = 'basic' | 'story' | 'visit';

function normalizeMapInput(raw: string) {
  const value = raw.trim();
  if (!value) return '';
  const fromIframe = value.match(/src\s*=\s*["']([^"']+)["']/i)?.[1]?.trim();
  return fromIframe || value;
}

function blankForm(): Omit<SalonSettings, 'id' | 'updatedAt'> {
  return {
    salonName: '',
    ownerName: '',
    phone: '',
    email: '',
    opening: '09:00',
    closing: '20:00',
    address: '',
    story: {
      homeEyebrow: '',
      homeTitle: '',
      homeBody: '',
      homeSignature: '',
      homeImage: '',
      aboutEyebrow: '',
      aboutTitle: '',
      aboutHeading: '',
      aboutBody: '',
      aboutImage: ''
    },
    visit: {
      eyebrow: '',
      title: '',
      note: '',
      locationName: '',
      mapUrl: '',
      mapEmbedUrl: ''
    }
  };
}

export function SettingsPanel() {
  const { data, action, busy } = useAdmin();
  const [tab, setTab] = useState<Tab>('basic');
  const [form, setForm] = useState(blankForm);

  useEffect(() => {
    if (!data?.settings) return;
    const s = data.settings;
    setForm({
      salonName: s.salonName,
      ownerName: s.ownerName,
      phone: s.phone,
      email: s.email,
      opening: s.opening,
      closing: s.closing,
      address: s.address,
      story: { ...s.story },
      visit: { ...s.visit }
    });
  }, [data?.settings]);

  if (!data) return null;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      visit: {
        ...form.visit,
        mapUrl: normalizeMapInput(form.visit.mapUrl),
        mapEmbedUrl: normalizeMapInput(form.visit.mapEmbedUrl)
      }
    };
    setForm(payload);
    await action('admin/settings', payload);
  };

  const saveButton = <button className="sa-btn" type="submit" form="salon-settings-form" disabled={busy}>
    {busy ? 'Saving…' : 'Save changes'}
  </button>;

  return <>
    <PageHeading
      eyebrow="Salon details"
      title="Salon settings"
      description="Manage basic info, Our story, and Visit us content for the public site."
      action={saveButton}
    />

    <div className="sa-tabs" role="tablist" aria-label="Settings sections">
      <button type="button" role="tab" aria-selected={tab === 'basic'} className={`sa-tab${tab === 'basic' ? ' is-active' : ''}`} onClick={() => setTab('basic')}>Basic</button>
      <button type="button" role="tab" aria-selected={tab === 'story'} className={`sa-tab${tab === 'story' ? ' is-active' : ''}`} onClick={() => setTab('story')}>Our story</button>
      <button type="button" role="tab" aria-selected={tab === 'visit'} className={`sa-tab${tab === 'visit' ? ' is-active' : ''}`} onClick={() => setTab('visit')}>Visit us</button>
    </div>

    <form id="salon-settings-form" onSubmit={onSubmit}>
      {tab === 'basic' && <div className="sa-panel">
        <div className="sa-panel-head">
          <h2>Basic information</h2>
        </div>
        <div className="sa-form-grid">
          <div className="sa-field">
            <label>Salon name</label>
            <input value={form.salonName} onChange={e => setForm({ ...form, salonName: e.target.value })} required />
          </div>
          <div className="sa-field">
            <label>Owner name</label>
            <input value={form.ownerName} onChange={e => setForm({ ...form, ownerName: e.target.value })} required />
          </div>
          <div className="sa-field">
            <label>Phone number</label>
            <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className="sa-field">
            <label>Email address</label>
            <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="sa-field">
            <label>Opening time</label>
            <input type="time" value={form.opening} onChange={e => setForm({ ...form, opening: e.target.value })} required />
          </div>
          <div className="sa-field">
            <label>Closing time</label>
            <input type="time" value={form.closing} onChange={e => setForm({ ...form, closing: e.target.value })} required />
          </div>
        </div>
      </div>}

      {tab === 'story' && <>
        <div className="sa-panel">
          <div className="sa-panel-head">
            <div>
              <h2>Home story band</h2>
              <p>Shown on the homepage “Our story” section</p>
            </div>
          </div>
          <div className="sa-form-grid">
            <div className="sa-field full">
              <label>Eyebrow</label>
              <input value={form.story.homeEyebrow} onChange={e => setForm({ ...form, story: { ...form.story, homeEyebrow: e.target.value } })} />
            </div>
            <div className="sa-field full">
              <label>Title</label>
              <textarea
                rows={2}
                placeholder={'Come as you are.\nLeave *feeling yourself.*'}
                value={form.story.homeTitle}
                onChange={e => setForm({ ...form, story: { ...form.story, homeTitle: e.target.value } })}
                required
              />
              <p className="sa-field-hint">Use a new line for a second line. Wrap emphasis in *like this*.</p>
            </div>
            <div className="sa-field full">
              <label>Body</label>
              <textarea
                rows={4}
                value={form.story.homeBody}
                onChange={e => setForm({ ...form, story: { ...form.story, homeBody: e.target.value } })}
                required
              />
            </div>
            <div className="sa-field full">
              <label>Signature</label>
              <input value={form.story.homeSignature} onChange={e => setForm({ ...form, story: { ...form.story, homeSignature: e.target.value } })} />
            </div>
            <ContentImageField
              label="Story image"
              value={form.story.homeImage}
              allowUrl
              onChange={homeImage => setForm({ ...form, story: { ...form.story, homeImage } })}
            />
          </div>
        </div>

        <div className="sa-panel">
          <div className="sa-panel-head">
            <div>
              <h2>Our story page</h2>
              <p>Full story at /about</p>
            </div>
          </div>
          <div className="sa-form-grid">
            <div className="sa-field full">
              <label>Eyebrow</label>
              <input value={form.story.aboutEyebrow} onChange={e => setForm({ ...form, story: { ...form.story, aboutEyebrow: e.target.value } })} />
            </div>
            <div className="sa-field full">
              <label>Page title</label>
              <textarea
                rows={2}
                value={form.story.aboutTitle}
                onChange={e => setForm({ ...form, story: { ...form.story, aboutTitle: e.target.value } })}
                required
              />
            </div>
            <div className="sa-field full">
              <label>Section heading</label>
              <input value={form.story.aboutHeading} onChange={e => setForm({ ...form, story: { ...form.story, aboutHeading: e.target.value } })} />
            </div>
            <div className="sa-field full">
              <label>Story body</label>
              <textarea
                rows={7}
                value={form.story.aboutBody}
                onChange={e => setForm({ ...form, story: { ...form.story, aboutBody: e.target.value } })}
                required
              />
              <p className="sa-field-hint">Separate paragraphs with a blank line.</p>
            </div>
            <ContentImageField
              label="About image"
              value={form.story.aboutImage}
              allowUrl
              onChange={aboutImage => setForm({ ...form, story: { ...form.story, aboutImage } })}
            />
          </div>
        </div>
      </>}

      {tab === 'visit' && <>
        <div className="sa-panel">
          <div className="sa-panel-head">
            <div>
              <h2>Visit us page</h2>
              <p>Copy shown at /contact</p>
            </div>
          </div>
          <div className="sa-form-grid">
            <div className="sa-field full">
              <label>Eyebrow</label>
              <input value={form.visit.eyebrow} onChange={e => setForm({ ...form, visit: { ...form.visit, eyebrow: e.target.value } })} />
            </div>
            <div className="sa-field full">
              <label>Page title</label>
              <textarea
                rows={2}
                value={form.visit.title}
                onChange={e => setForm({ ...form, visit: { ...form.visit, title: e.target.value } })}
                required
              />
            </div>
            <div className="sa-field full">
              <label>Supporting note</label>
              <textarea
                rows={3}
                value={form.visit.note}
                onChange={e => setForm({ ...form, visit: { ...form.visit, note: e.target.value } })}
              />
            </div>
          </div>
        </div>

        <div className="sa-panel">
          <div className="sa-panel-head">
            <div>
              <h2>Location</h2>
              <p>Address and map details for Visit us</p>
            </div>
          </div>
          <div className="sa-form-grid">
            <div className="sa-field full">
              <label>Location name</label>
              <input
                placeholder="e.g. Indiranagar studio"
                value={form.visit.locationName}
                onChange={e => setForm({ ...form, visit: { ...form.visit, locationName: e.target.value } })}
              />
            </div>
            <div className="sa-field full">
              <label>Salon address</label>
              <textarea
                rows={3}
                placeholder="Street, area, city, PIN"
                value={form.address}
                onChange={e => setForm({ ...form, address: e.target.value })}
              />
            </div>
            <div className="sa-field full">
              <label>Google Maps link</label>
              <input
                placeholder="https://maps.app.goo.gl/..."
                value={form.visit.mapUrl}
                onChange={e => setForm({ ...form, visit: { ...form.visit, mapUrl: e.target.value } })}
                onBlur={e => setForm({ ...form, visit: { ...form.visit, mapUrl: normalizeMapInput(e.target.value) } })}
              />
              <p className="sa-field-hint">Used for the “Get directions” button. Leave blank to build one from the address.</p>
            </div>
            <div className="sa-field full">
              <label>Map embed URL <span className="sa-optional">(optional)</span></label>
              <textarea
                rows={3}
                placeholder="Paste the embed iframe or just the src URL"
                value={form.visit.mapEmbedUrl}
                onChange={e => setForm({ ...form, visit: { ...form.visit, mapEmbedUrl: e.target.value } })}
                onBlur={e => setForm({ ...form, visit: { ...form.visit, mapEmbedUrl: normalizeMapInput(e.target.value) } })}
              />
              <p className="sa-field-hint">Paste the full iframe from Google Maps → Share → Embed a map, or only the src URL. We extract the link automatically.</p>
            </div>
          </div>
        </div>
      </>}

      <div className="sa-form-footer">
        {saveButton}
      </div>
    </form>
  </>;
}
