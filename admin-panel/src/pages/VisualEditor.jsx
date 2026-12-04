import { useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';

const DEFAULT_SITE = import.meta.env.VITE_CUSTOMER_SITE_URL || 'https://www.bharatproexpert.com';

export default function VisualEditor() {
  const frame = useRef(null);
  const [siteUrl, setSiteUrl] = useState(DEFAULT_SITE);
  const [device, setDevice] = useState('desktop');
  const [selected, setSelected] = useState(null);
  const [draftValue, setDraftValue] = useState('');
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const previewUrl = useMemo(() => {
    try { const u = new URL(siteUrl); u.searchParams.set('bpeVisualEditor','1'); return u.toString(); }
    catch (_) { return ''; }
  }, [siteUrl]);

  async function loadHistory() {
    if (!supabase) return;
    setLoadingHistory(true);
    const { data, error } = await supabase.from('admin_visual_edits').select('*')
      .order('created_at', { ascending: false }).limit(40);
    if (error) setMessage(error.message); else setHistory(data || []);
    setLoadingHistory(false);
  }
  useEffect(() => {
    loadHistory();
    function onMessage(event) {
      if (!frame.current || event.source !== frame.current.contentWindow) return;
      let expected;
      try { expected = new URL(siteUrl).origin; } catch (_) { return; }
      if (event.origin !== expected || !event.data) return;
      if (event.data.type === 'BPE_VISUAL_READY') { setReady(true); setMessage('Website preview connected. Click any supported text or image to edit.'); }
      if (event.data.type === 'BPE_VISUAL_SELECTED') {
        setSelected(event.data.payload);
        setDraftValue(event.data.payload.value || '');
        setMessage('Selected element: ' + event.data.payload.label);
      }
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [siteUrl]);

  function applyPreview(value = draftValue) {
    if (!selected || !frame.current?.contentWindow) return;
    frame.current.contentWindow.postMessage({
      type: 'BPE_VISUAL_APPLY',
      payload: { selector: selected.selector, property: selected.property, value }
    }, new URL(siteUrl).origin);
  }
  async function saveDraft() {
    if (!selected || !supabase) return;
    setSaving(true); setMessage('');
    const { error } = await supabase.from('admin_visual_edits').insert({
      page: (() => { try { return new URL(siteUrl).pathname || '/'; } catch (_) { return '/'; } })(),
      selector: selected.selector, property: selected.property, value: draftValue,
      status: 'draft'
    });
    if (error) setMessage(error.message);
    else { setMessage('Draft saved. The live website is unchanged.'); await loadHistory(); }
    setSaving(false);
  }
  async function publishDraft(row) {
    if (!supabase || !window.confirm('Publish this change to the customer website?')) return;
    setSaving(true);
    const { error } = await supabase.from('admin_visual_edits').update({
      status: 'published', published_at: new Date().toISOString(), updated_at: new Date().toISOString()
    }).eq('id', row.id);
    if (error) setMessage(error.message);
    else { setMessage('Published. The customer website applies published edits when its visual bridge is deployed.'); await loadHistory(); }
    setSaving(false);
  }
  async function rollback(row) {
    if (!supabase || !window.confirm('Create a new draft using this previous version?')) return;
    setSaving(true);
    const { error } = await supabase.from('admin_visual_edits').insert({
      page: row.page, selector: row.selector, property: row.property, value: row.value, status: 'draft'
    });
    if (error) setMessage(error.message);
    else { setMessage('Previous version copied to Draft. Review and publish it when ready.'); await loadHistory(); }
    setSaving(false);
  }

  return <div className="visual-editor">
    <div className="visual-editor-head">
      <div><p className="eyebrow">TINACMS · VISUAL WORKSPACE</p><h1>Live Website Visual Editor</h1>
        <p className="muted">Open the real customer website, select supported text or images, preview edits, then save a draft or publish.</p></div>
      <div className="visual-actions"><span className={ready?'connection-pill connected':'connection-pill'}>{ready?'Preview connected':'Connecting preview…'}</span><button className="btn btn-outline" onClick={()=>{setReady(false);frame.current?.contentWindow?.location.reload();}}>Refresh preview</button></div>
    </div>
    <div className="visual-urlbar"><label>Customer website URL<input value={siteUrl} onChange={e=>setSiteUrl(e.target.value)} onBlur={()=>{setReady(false);setSelected(null);}} placeholder="https://www.bharatproexpert.com"/></label><button className="btn btn-primary" onClick={()=>{setReady(false);setSelected(null);if(frame.current)frame.current.src=previewUrl;}}>Load website</button></div>
    <div className="visual-workspace">
      <section className="visual-preview"><div className="visual-preview-toolbar"><b>Website mirror</b><span>Live customer-site preview · click text, image or a section background</span><div className="actions">{[['desktop','Desktop'],['tablet','Tablet'],['mobile','Mobile']].map(([key,label])=><button key={key} className={`btn btn-sm ${device===key?'btn-primary':'btn-outline'}`} onClick={()=>setDevice(key)}>{label}</button>)}</div></div>
        {previewUrl ? <iframe ref={frame} title="Bharat Pro Expert visual website preview" src={previewUrl} onLoad={()=>setReady(false)} style={{width:device==='mobile'?390:device==='tablet'?768:'100%',maxWidth:'100%',margin:'0 auto',display:'block'}}/> : <div className="alert">Enter a valid website URL.</div>}
      </section>
      <aside className="visual-inspector">
        <h3>Selected element</h3>
        {selected ? <>
          <p className="tiny">Target: {selected.label}</p><p className="visual-selector">{selected.selector}</p>
          <label>{selected.property === 'image' ? 'Image URL' : selected.property === 'background' ? 'Background (CSS color or url(...))' : 'Text content'}
            {selected.property === 'image' || selected.property === 'background' ? <input value={draftValue} onChange={e=>setDraftValue(e.target.value)}/> : <textarea rows="6" value={draftValue} onChange={e=>setDraftValue(e.target.value)}/>}
          </label>
          <div className="stack"><button className="btn btn-outline" onClick={()=>applyPreview()}>Preview change</button><button className="btn btn-primary" disabled={saving} onClick={saveDraft}>{saving?'Saving…':'Save Draft'}</button></div>
        </> : <div className="empty-state"><b>No element selected</b><p>Click a heading, paragraph, image, or blank area of a section to select its background.</p></div>}
        {message&&<p className="visual-message">{message}</p>}
        <div className="visual-safety"><b>Publishing safety</b><p>Drafts do not change the live website. Prices, booking, payment and customer data are excluded from this visual editor.</p></div>
      </aside>
    </div>
    <section className="panel visual-history"><div className="panel-head"><h3>Drafts, published changes & history</h3><button className="btn btn-outline btn-sm" onClick={loadHistory}>Refresh</button></div>
      {loadingHistory?<p className="muted">Loading versions…</p>:!history.length?<p className="muted">No visual edits saved yet.</p>:<div className="table-wrap"><table><thead><tr><th>Status</th><th>Page</th><th>Element</th><th>Value</th><th>Created</th><th>Action</th></tr></thead><tbody>
        {history.map(row=><tr key={row.id}><td><span className="pill">{row.status}</span></td><td>{row.page}</td><td>{row.property}</td><td>{String(row.value).slice(0,70)}</td><td>{new Date(row.created_at).toLocaleString()}</td><td><div className="actions">{row.status==='draft'&&<button className="btn btn-primary btn-sm" disabled={saving} onClick={()=>publishDraft(row)}>Publish</button>}<button className="btn btn-outline btn-sm" disabled={saving} onClick={()=>rollback(row)}>Restore as draft</button></div></td></tr>)}
      </tbody></table></div>}
    </section>
  </div>;
}
