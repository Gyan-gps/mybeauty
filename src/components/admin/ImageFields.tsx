'use client';

const MAX_BYTES = 400_000;

async function readImage(file: File) {
  if (!file.type.startsWith('image/')) throw new Error('Please choose an image file.');
  if (file.size > MAX_BYTES) throw new Error('Keep each image under 400KB.');
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read that image.'));
    reader.readAsDataURL(file);
  });
}

export function ContentImageField({
  label = 'Image',
  value,
  onChange,
  allowUrl = false
}: {
  label?: string;
  value?: string;
  onChange: (value: string) => void;
  allowUrl?: boolean;
}) {
  return <div className="sa-field full">
    <label>{label} <span className="sa-optional">(optional)</span></label>
    <div className="sa-image-row">
      {value ? <img src={value} alt="" className="sa-image-preview" /> : null}
      <div className="sa-image-actions">
        <label className="sa-btn-light sa-file-label">
          {value ? 'Change photo' : 'Choose photo'}
          <input
            type="file"
            accept="image/*"
            hidden
            onChange={async e => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (!file) return;
              try {
                onChange(await readImage(file));
              } catch (err) {
                alert((err as Error).message);
              }
            }}
          />
        </label>
        {value ? <button type="button" className="sa-link-btn" onClick={() => onChange('')}>Remove</button> : null}
      </div>
    </div>
    {allowUrl ? <input
      className="sa-image-url"
      placeholder="Or paste an image URL"
      value={value?.startsWith('http') ? value : ''}
      onChange={e => onChange(e.target.value.trim())}
    /> : null}
  </div>;
}

export function StaffImageField({
  value,
  onChange
}: {
  value?: string;
  onChange: (value: string) => void;
}) {
  return <ContentImageField label="Photo" value={value} onChange={onChange} />;
}

export function ServiceImagesField({
  values,
  onChange
}: {
  values: string[];
  onChange: (values: string[]) => void;
}) {
  return <div className="sa-field full">
    <label>Images <span className="sa-optional">(optional, multiple)</span></label>
    <div className="sa-image-grid">
      {values.map((src, i) => <div className="sa-image-tile" key={`${i}-${src.slice(0, 24)}`}>
        <img src={src} alt={`Service ${i + 1}`} />
        <button
          type="button"
          className="sa-image-remove"
          aria-label="Remove image"
          onClick={() => onChange(values.filter((_, j) => j !== i))}
        >×</button>
      </div>)}
    </div>
    <div className="sa-image-actions">
      <label className="sa-btn-light sa-file-label">
        Add images
        <input
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={async e => {
            const files = Array.from(e.target.files || []);
            e.target.value = '';
            if (!files.length) return;
            try {
              const next = [...values];
              for (const file of files) {
                if (next.length >= 6) break;
                next.push(await readImage(file));
              }
              onChange(next);
            } catch (err) {
              alert((err as Error).message);
            }
          }}
        />
      </label>
      {values.length ? <button type="button" className="sa-link-btn" onClick={() => onChange([])}>Clear all</button> : null}
    </div>
  </div>;
}
