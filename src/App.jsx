import { useEffect, useMemo, useState } from 'react'
import { defaultSettings, demoProducts, formatPrice, getProducts, getStoreSettings } from './lib/catalog.js'
import { supabase, supabaseConfigured } from './lib/supabase.js'

const categories = ['Todos', 'Anillos', 'Collares', 'Aretes', 'Pulseras', 'Dijes', 'Accesorios']
const categoryKey = (value) => value.toLocaleLowerCase('es')

function App() {
  const isAdmin = window.location.pathname.replace(/\/+$/, '') === '/admin'
  return isAdmin ? <AdminPage /> : <StorePage />
}

function StorePage() {
  const [settings, setSettings] = useState(defaultSettings)
  const [products, setProducts] = useState(supabaseConfigured ? [] : demoProducts)
  const [loading, setLoading] = useState(supabaseConfigured)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('Todos')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [themeOverride, setThemeOverride] = useState(null)
  const theme = themeOverride || settings.tema

  useEffect(() => {
    let active = true
    Promise.all([getStoreSettings(), getProducts()])
      .then(([shop, inventory]) => {
        if (!active) return
        setSettings(shop)
        setProducts(inventory)
      })
      .catch((reason) => {
        if (active) setError(`No pudimos cargar la tienda: ${reason.message}`)
      })
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [])

  useEffect(() => {
    document.documentElement.style.setProperty('--brand', settings.color_primario || defaultSettings.color_primario)
    document.documentElement.style.setProperty('--paper', settings.color_fondo || defaultSettings.color_fondo)
    document.documentElement.style.setProperty('--ink', settings.color_texto || defaultSettings.color_texto)
  }, [settings])

  const shownProducts = useMemo(() => products.filter((product) => {
    const matchesCategory = filter === 'Todos' || product.categoria === categoryKey(filter)
    const term = search.trim().toLocaleLowerCase('es')
    const matchesSearch = !term || `${product.nombre} ${product.descripcion} ${product.referencia}`.toLocaleLowerCase('es').includes(term)
    return matchesCategory && matchesSearch
  }), [filter, products, search])
  const featured = products.filter((product) => product.destacado)
  const whatsappUrl = (product) => {
    const phone = (settings.whatsapp || '').replace(/\D/g, '')
    const message = encodeURIComponent(`Hola, me interesa ${product.nombre} (${product.referencia}). ¿Me compartes más información?`)
    return phone ? `https://wa.me/${phone}?text=${message}` : `https://wa.me/?text=${message}`
  }

  return (
    <div className={theme === 'oscuro' ? 'store theme-dark' : 'store'}>
      <header className="site-header">
        <button className="brand" type="button" onClick={() => { setThemeOverride(theme === 'oscuro' ? 'claro' : 'oscuro'); window.scrollTo({ top: 0, behavior: 'smooth' }) }} aria-label={`Cambiar al modo ${theme === 'oscuro' ? 'claro' : 'oscuro'}`} title={`Cambiar al modo ${theme === 'oscuro' ? 'claro' : 'oscuro'}`}><img src={theme === 'oscuro' ? '/logo1.png' : '/logo2.png'} alt="D’Martínez Esmeraldas" /></button>
        <nav className="main-nav" aria-label="Navegación principal"><a href="#interes">De tu interés</a><a href="#catalogo">Colección</a><a href="#historia">Nuestra historia</a></nav>
        <a className="simulator-link" href="/retro-sync.html" aria-label="Abrir simulador Retro Sync" title="Simulador Retro Sync"><span aria-hidden="true">✳</span></a>
        <a className="header-cta" href="#catalogo">Explorar colección <span>↗</span></a>
      </header>

      <main>
        <section className="hero" id="inicio">
          <div className="hero-copy">
            <p className="eyebrow"><span /> ESENCIA COLOMBIANA · JOYAS CON HISTORIA</p>
            <h1>{settings.titulo_portada || defaultSettings.titulo_portada}</h1>
            <p className="hero-intro">{settings.descripcion_portada || defaultSettings.descripcion_portada}</p>
            <a className="button button-dark" href="#catalogo">Descubre la colección <span>→</span></a>
            <div className="hero-note"><span className="note-mark">✳</span><span>Hecho para perdurar.<br />Elegido para ti.</span></div>
          </div>
          <div className="hero-visual" role="img" aria-label="Collar y aretes con detalles verdes">
            <div className="hero-image" />
            <div className="hero-caption"><span>PIEZAS CON ORIGEN</span><span>BOYACÁ, COLOMBIA ✳</span></div>
            <div className="hero-seal"><span>VERDE</span><b>✳</b><span>ETERNO</span></div>
          </div>
          <div className="hero-bottom"><span>01 — 03</span><span className="hero-line" /><span>Una tradición que brilla contigo</span></div>
        </section>

        <section className="trust-strip" aria-label="Nuestro compromiso"><p><span>✳</span> Esmeraldas colombianas</p><p><span>✦</span> Atención personalizada</p><p><span>↗</span> Compra fácil por WhatsApp</p></section>

        <section className="section featured-section" id="interes">
          <div className="section-heading"><div><p className="eyebrow">SELECCIÓN DE LA CASA</p><h2>De tu <em>interés</em></h2></div><p className="section-description">Piezas favoritas y nuevos hallazgos, elegidos para sorprenderte.</p></div>
          {error && <p className="notice notice-error">{error}</p>}
          <ProductGrid products={featured.slice(0, 3)} loading={loading} onSelect={setSelected} whatsappUrl={whatsappUrl} />
        </section>

        <section className="catalog-section" id="catalogo">
          <div className="section catalog-inner">
            <div className="section-heading catalog-heading"><div><p className="eyebrow">ENCUENTRA TU PIEZA</p><h2>Nuestra <em>colección</em></h2></div><p className="section-description">Cada detalle tiene su propia historia. Encuentra la tuya.</p></div>
            <div className="catalog-controls">
              <label className="search-box"><span aria-hidden="true">⌕</span><span className="visually-hidden">Buscar productos</span><input value={search} onChange={(event) => setSearch(event.target.value)} type="search" placeholder="Buscar una joya…" /></label>
              <div className="filter-list" aria-label="Filtrar por categoría">{categories.map((category) => <button key={category} className={`filter-button ${filter === category ? 'active' : ''}`} type="button" onClick={() => setFilter(category)}>{category}</button>)}</div>
            </div>
            {!supabaseConfigured && <p className="demo-note">Estás viendo una colección de muestra. Conecta Supabase para publicar tus productos.</p>}
            <p className="results-count" aria-live="polite">{shownProducts.length} {shownProducts.length === 1 ? 'pieza' : 'piezas'}</p>
            <ProductGrid products={shownProducts} loading={loading} onSelect={setSelected} whatsappUrl={whatsappUrl} />
          </div>
        </section>

        <section className="story-section" id="historia">
          <div className="story-photo" role="img" aria-label="Esmeralda colombiana" />
          <div className="story-copy"><p className="eyebrow">EL VERDE QUE NOS IDENTIFICA</p><h2>De nuestra tierra,<br /><em>para acompañarte.</em></h2><p>El carácter profundo de una esmeralda colombiana, la calidez de un detalle hecho con intención. Seleccionamos cada pieza pensando en los momentos que merece guardar.</p><a href="#catalogo" className="text-link">Encuentra la tuya <span>→</span></a><span className="story-flower">✳</span></div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand"><img src={theme === 'oscuro' ? '/logo1.png' : '/logo2.png'} alt="D’Martínez Esmeraldas" /><p>Joyas para momentos<br />que se quedan contigo.</p></div>
          <div><p className="footer-label">HABLEMOS</p><a href={settings.whatsapp ? `https://wa.me/${settings.whatsapp.replace(/\D/g, '')}` : '#catalogo'} target={settings.whatsapp ? '_blank' : undefined} rel="noreferrer">{settings.telefono || 'Escríbenos por WhatsApp'}</a>{settings.correo && <a href={`mailto:${settings.correo}`}>{settings.correo}</a>}</div>
          <div><p className="footer-label">SÍGUENOS</p>{settings.instagram && <a href={settings.instagram} target="_blank" rel="noreferrer">Instagram ↗</a>}{settings.facebook && <a href={settings.facebook} target="_blank" rel="noreferrer">Facebook ↗</a>}</div>
          <div><p className="footer-label">DESCUBRE</p><a href="#interes">De tu interés</a><a href="#catalogo">Nuestros productos</a></div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} D’Martínez Esmeraldas</span><a href="/admin">Acceso administrador</a></div>
      </footer>
      {selected && <ProductDialog product={selected} onClose={() => setSelected(null)} whatsappUrl={whatsappUrl} />}
    </div>
  )
}

function ProductGrid({ products, loading, onSelect, whatsappUrl }) {
  if (loading) return <div className="product-grid"><p className="loading-message">Descubriendo piezas especiales…</p></div>
  if (!products.length) return <div className="empty-products"><span>✳</span><p>No encontramos piezas con esos criterios.</p></div>
  return <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} onSelect={onSelect} whatsappUrl={whatsappUrl} />)}</div>
}

function ProductCard({ product, onSelect, whatsappUrl }) {
  const image = product.fotos_producto?.[0]?.url
  return (
    <article className="product-card">
      <button type="button" className="product-image-button" onClick={() => onSelect(product)} aria-label={`Ver detalles de ${product.nombre}`}>
        <div className="product-image">{image ? <img src={image} alt={product.nombre} loading="lazy" /> : <img src="/logo1.png" alt="" loading="lazy" />}</div>
        {product.destacado && <span className="product-badge">De la casa</span>}
      </button>
      <div className="product-info"><div><p className="product-category">{product.categoria}</p><h3>{product.nombre}</h3></div><span className="product-price">{Number(product.precio) > 0 ? formatPrice(product.precio) : 'Consultar precio'}</span></div>
      <p className="product-description">{product.descripcion || 'Una pieza especial, hecha para acompañarte.'}</p>
      <div className="product-actions"><button type="button" className="text-link" onClick={() => onSelect(product)}>Ver detalles <span>↗</span></button><a className="product-order" href={whatsappUrl(product)} target="_blank" rel="noreferrer">Consultar <span>→</span></a></div>
    </article>
  )
}

function ProductDialog({ product, onClose, whatsappUrl }) {
  useEffect(() => {
    const handleEscape = (event) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [onClose])
  const image = product.fotos_producto?.[0]?.url
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section className="product-modal" role="dialog" aria-modal="true" aria-labelledby="product-detail-title"><button className="modal-close" type="button" onClick={onClose} aria-label="Cerrar detalle">×</button><div className="modal-image">{image && <img src={image} alt={product.nombre} />}</div><div className="modal-copy"><p className="eyebrow">{product.categoria} · {product.referencia}</p><h2 id="product-detail-title">{product.nombre}</h2><p className="modal-price">{Number(product.precio) > 0 ? formatPrice(product.precio) : 'Consultar precio'}</p><p>{product.descripcion}</p><dl>{product.material && <><dt>Material</dt><dd>{product.material}</dd></>}{product.peso_esmeralda > 0 && <><dt>Esmeralda</dt><dd>{product.peso_esmeralda} quilates</dd></>}{product.talla && <><dt>Talla</dt><dd>{product.talla}</dd></>}</dl><a className="button button-dark" href={whatsappUrl(product)} target="_blank" rel="noreferrer">Preguntar por WhatsApp <span>→</span></a></div></section></div>
}

function AdminPage() {
  const [session, setSession] = useState(null)
  const [checking, setChecking] = useState(supabaseConfigured)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [products, setProducts] = useState([])
  const [settings, setSettings] = useState(defaultSettings)
  const [tab, setTab] = useState('productos')
  const [editing, setEditing] = useState(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) setMessage(error.message)
      setSession(data.session)
      setChecking(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession))
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) return
    Promise.all([getProducts({ admin: true }), getStoreSettings()])
      .then(([inventory, shop]) => { setProducts(inventory); setSettings(shop) })
      .catch((error) => setNotice(error.message))
  }, [session])

  async function login(event) {
    event.preventDefault()
    if (!supabase) return
    setBusy(true)
    setMessage('')
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setMessage(error.message)
    else setSession(data.session)
    setBusy(false)
  }

  async function logout() {
    const { error } = await supabase.auth.signOut()
    if (error) setNotice(error.message)
    else setSession(null)
  }

  async function saveSettings(event) {
    event.preventDefault()
    setBusy(true)
    setNotice('')
    const { error } = await supabase.from('configuracion_tienda').upsert({ ...settings, id: 1 })
    setBusy(false)
    setNotice(error ? `No se guardó: ${error.message}` : 'Información de la tienda guardada.')
  }

  async function saveProduct(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const id = form.get('id') || crypto.randomUUID()
    const newFiles = form.getAll('fotos').filter((file) => file.size > 0)
    setBusy(true)
    setNotice('')
    const product = {
      id,
      nombre: form.get('nombre').trim(),
      referencia: form.get('referencia').trim(),
      categoria: form.get('categoria'),
      precio: Number(form.get('precio')),
      descripcion: form.get('descripcion').trim(),
      material: form.get('material').trim(),
      peso_esmeralda: Number(form.get('peso_esmeralda')) || 0,
      talla: form.get('talla').trim(),
      unidades: Number(form.get('unidades')),
      destacado: form.get('destacado') === 'on',
      visible: form.get('visible') === 'on',
    }
    const { error: productError } = await supabase.from('productos').upsert(product)
    if (productError) {
      setNotice(`No se pudo guardar el producto: ${productError.message}`)
      setBusy(false)
      return
    }
    let nextPhotos = JSON.parse(form.get('existing_photos') || '[]')
    for (const file of newFiles) {
      const path = `${id}/${crypto.randomUUID()}-${file.name.replace(/[^\w.-]/g, '-')}`
      const { error: uploadError } = await supabase.storage.from('productos').upload(path, file, { upsert: false })
      if (uploadError) {
        setNotice(`El producto se guardó, pero no se pudo subir una imagen: ${uploadError.message}`)
        setBusy(false)
        return
      }
      const { data } = supabase.storage.from('productos').getPublicUrl(path)
      nextPhotos = [...nextPhotos, { url: data.publicUrl, orden: nextPhotos.length }]
    }
    const { error: removeError } = await supabase.from('fotos_producto').delete().eq('producto_id', id)
    if (removeError) {
      setNotice(`El producto se guardó, pero no se actualizaron sus fotos: ${removeError.message}`)
      setBusy(false)
      return
    }
    if (nextPhotos.length) {
      const { error: photoError } = await supabase.from('fotos_producto').insert(nextPhotos.map((photo, index) => ({ producto_id: id, url: photo.url, orden: index })))
      if (photoError) {
        setNotice(`El producto se guardó, pero no se registraron sus fotos: ${photoError.message}`)
        setBusy(false)
        return
      }
    }
    setProducts(await getProducts({ admin: true }))
    setEditing(null)
    setNotice('Producto guardado correctamente.')
    setBusy(false)
  }

  async function deleteProduct(product) {
    if (!window.confirm(`¿Eliminar "${product.nombre}" de la tienda?`)) return
    const { error } = await supabase.from('productos').delete().eq('id', product.id)
    if (error) setNotice(`No se pudo eliminar: ${error.message}`)
    else {
      setProducts((current) => current.filter((item) => item.id !== product.id))
      setNotice('Producto eliminado.')
    }
  }

  if (!supabaseConfigured) return <AdminShell><SetupCard /></AdminShell>
  if (checking) return <AdminShell><p className="admin-loading">Verificando sesión…</p></AdminShell>
  if (!session) return <AdminShell><section className="login-card"><a className="admin-logo" href="/"><img src="/logo2.png" alt="D’Martínez Esmeraldas" /></a><p className="eyebrow">ESPACIO PRIVADO</p><h1>Bienvenida/o</h1><p className="login-intro">Ingresa con la cuenta de administración de la tienda.</p><form onSubmit={login}><label>Correo electrónico<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></label><label>Contraseña<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label><button className="button button-dark" disabled={busy}>{busy ? 'Ingresando…' : 'Iniciar sesión'}</button>{message && <p className="form-message" role="alert">{message}</p>}</form><a className="back-link" href="/">← Volver a la tienda</a></section></AdminShell>

  return (
    <AdminShell>
      <div className="admin-dashboard">
        <header className="dashboard-header"><div><p className="eyebrow">D’MARTÍNEZ ESMERALDAS</p><h1>Tu tienda, a tu manera.</h1></div><div className="admin-header-actions"><a className="text-link" href="/">Ver tienda ↗</a><button className="button button-quiet" type="button" onClick={logout}>Cerrar sesión</button></div></header>
        <div className="admin-stats"><div><strong>{products.length}</strong><span>Productos</span></div><div><strong>{products.filter((product) => product.visible).length}</strong><span>Visibles</span></div><div><strong>{products.reduce((total, product) => total + Number(product.unidades || 0), 0)}</strong><span>Unidades disponibles</span></div></div>
        <div className="admin-tabs"><button className={tab === 'productos' ? 'active' : ''} onClick={() => setTab('productos')}>Inventario</button><button className={tab === 'tienda' ? 'active' : ''} onClick={() => setTab('tienda')}>Datos y apariencia</button></div>
        {notice && <p className="notice" role="status">{notice}</p>}
        {tab === 'productos' ? <section className="admin-panel"><div className="panel-heading"><div><p className="eyebrow">TU COLECCIÓN</p><h2>Inventario</h2></div><button className="button button-dark" onClick={() => setEditing({ nuevo: true })}>+ Agregar producto</button></div>{products.length ? <div className="inventory-list">{products.map((product) => <article className="inventory-row" key={product.id}><div className="inventory-thumb">{product.fotos_producto?.[0]?.url && <img src={product.fotos_producto[0].url} alt="" />}</div><div className="inventory-main"><strong>{product.nombre}</strong><span>{product.referencia} · {product.categoria}</span></div><span className={`inventory-visibility ${product.visible ? 'is-visible' : ''}`}>{product.visible ? 'Publicado' : 'Oculto'}</span><span className="inventory-stock">{product.unidades} un.</span><strong className="inventory-price">{formatPrice(product.precio)}</strong><div className="inventory-actions"><button onClick={() => setEditing(product)}>Editar</button><button onClick={() => deleteProduct(product)}>Eliminar</button></div></article>)}</div> : <div className="empty-admin"><p>Aún no tienes productos.</p><button className="button button-dark" onClick={() => setEditing({ nuevo: true })}>Crear el primer producto</button></div>}</section> : <section className="admin-panel"><div className="panel-heading"><div><p className="eyebrow">PRESENCIA DE MARCA</p><h2>Datos de la tienda</h2></div></div><form className="settings-form" onSubmit={saveSettings}><label>Frase principal<textarea maxLength="100" value={settings.titulo_portada || ''} onChange={(event) => setSettings({ ...settings, titulo_portada: event.target.value })} required /></label><label>Texto de portada<textarea maxLength="240" value={settings.descripcion_portada || ''} onChange={(event) => setSettings({ ...settings, descripcion_portada: event.target.value })} required /></label><div className="form-row"><label>Apariencia<select value={settings.tema || 'claro'} onChange={(event) => setSettings({ ...settings, tema: event.target.value })}><option value="claro">Clara</option><option value="oscuro">Oscura</option></select></label><label>Color principal<input type="color" value={settings.color_primario || defaultSettings.color_primario} onChange={(event) => setSettings({ ...settings, color_primario: event.target.value })} /></label><label>Color de fondo<input type="color" value={settings.color_fondo || defaultSettings.color_fondo} onChange={(event) => setSettings({ ...settings, color_fondo: event.target.value })} /></label><label>Color del texto<input type="color" value={settings.color_texto || defaultSettings.color_texto} onChange={(event) => setSettings({ ...settings, color_texto: event.target.value })} /></label></div><div className="form-row"><label>WhatsApp (código de país + número)<input inputMode="numeric" placeholder="573001234567" value={settings.whatsapp || ''} onChange={(event) => setSettings({ ...settings, whatsapp: event.target.value })} /></label><label>Teléfono visible<input type="tel" value={settings.telefono || ''} onChange={(event) => setSettings({ ...settings, telefono: event.target.value })} /></label></div><label>Correo de contacto<input type="email" value={settings.correo || ''} onChange={(event) => setSettings({ ...settings, correo: event.target.value })} /></label><div className="form-row"><label>Instagram (URL completa)<input type="url" placeholder="https://instagram.com/" value={settings.instagram || ''} onChange={(event) => setSettings({ ...settings, instagram: event.target.value })} /></label><label>Facebook (URL completa)<input type="url" placeholder="https://facebook.com/" value={settings.facebook || ''} onChange={(event) => setSettings({ ...settings, facebook: event.target.value })} /></label></div><button className="button button-dark" disabled={busy}>{busy ? 'Guardando…' : 'Guardar información'}</button></form></section>}
      </div>
      {editing && <ProductEditor key={editing.id || 'nuevo'} product={editing.nuevo ? null : editing} busy={busy} onClose={() => setEditing(null)} onSave={saveProduct} />}
    </AdminShell>
  )
}

function AdminShell({ children }) {
  return <main className="admin-shell"><a className="admin-back" href="/">← Volver a la tienda</a>{children}</main>
}

function SetupCard() {
  return <section className="setup-card"><p className="eyebrow">CONFIGURACIÓN PENDIENTE</p><h1>Conecta tu tienda</h1><p>Agrega la URL y la clave publicable de Supabase en el archivo <code>.env</code>. Sigue los pasos de <code>README.md</code> para crear las tablas y configurar Storage.</p><a className="back-link" href="/">← Volver a la tienda</a></section>
}

function ProductEditor({ product, busy, onClose, onSave }) {
  const [photos, setPhotos] = useState(product?.fotos_producto || [])
  return <div className="modal-backdrop admin-modal-backdrop"><form className="editor-form" onSubmit={onSave}><button className="modal-close" type="button" onClick={onClose} aria-label="Cerrar">×</button><p className="eyebrow">FICHA DE PRODUCTO</p><h2>{product ? 'Editar producto' : 'Nuevo producto'}</h2><input name="id" type="hidden" defaultValue={product?.id || ''} /><div className="form-row"><label>Nombre<input name="nombre" maxLength="100" defaultValue={product?.nombre || ''} required /></label><label>Referencia<input name="referencia" maxLength="32" defaultValue={product?.referencia || ''} required /></label></div><div className="form-row"><label>Categoría<select name="categoria" defaultValue={product?.categoria || 'anillos'}>{categories.slice(1).map((category) => <option key={category} value={categoryKey(category)}>{category}</option>)}</select></label><label>Precio (COP)<input name="precio" type="number" min="0" step="1" defaultValue={product?.precio ?? ''} required /></label></div><label>Descripción<textarea name="descripcion" rows="3" maxLength="1000" defaultValue={product?.descripcion || ''} /></label><div className="form-row"><label>Material<input name="material" maxLength="120" defaultValue={product?.material || ''} placeholder="Oro amarillo de 18k" /></label><label>Peso de esmeralda (quilates)<input name="peso_esmeralda" type="number" min="0" step="0.01" defaultValue={product?.peso_esmeralda || ''} /></label></div><div className="form-row"><label>Talla (si aplica)<input name="talla" maxLength="40" defaultValue={product?.talla || ''} /></label><label>Unidades disponibles<input name="unidades" type="number" min="0" step="1" defaultValue={product?.unidades ?? 0} required /></label></div><div className="check-row"><label><input name="destacado" type="checkbox" defaultChecked={product?.destacado || false} /> Mostrar en «De tu interés»</label><label><input name="visible" type="checkbox" defaultChecked={product?.visible ?? true} /> Visible en la tienda</label></div><fieldset className="photo-fieldset"><legend>Fotos del producto</legend><label className="upload-label">Agregar fotos<input name="fotos" type="file" accept="image/jpeg,image/png,image/webp" multiple /><span>JPG, PNG o WebP. Las imágenes existentes se conservan.</span></label><div className="photo-list">{photos.map((photo, index) => <div className="photo-preview" key={photo.url}><img src={photo.url} alt={`Foto ${index + 1}`} /><button type="button" aria-label={`Quitar foto ${index + 1}`} onClick={() => setPhotos((current) => current.filter((item) => item.url !== photo.url))}>×</button></div>)}</div><input type="hidden" name="existing_photos" value={JSON.stringify(photos)} /></fieldset><div className="editor-actions"><button className="button button-quiet" type="button" onClick={onClose}>Cancelar</button><button className="button button-dark" type="submit" disabled={busy}>{busy ? 'Guardando…' : 'Guardar producto'}</button></div></form></div>
}

export default App
