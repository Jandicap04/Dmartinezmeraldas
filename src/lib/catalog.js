import { supabase } from './supabase.js'

export const defaultSettings = {
  titulo_portada: 'Una joya única, como tu historia.',
  descripcion_portada: 'Esmeraldas colombianas y diseño atemporal. Piezas especiales para celebrar eso que te hace irrepetible.',
  tema: 'claro',
  color_primario: '#245744',
  color_fondo: '#f8f7f2',
  color_texto: '#252a26',
  whatsapp: '',
  telefono: '',
  correo: '',
  instagram: '',
  facebook: '',
}

export const demoProducts = [
  {
    id: 'demo-1', nombre: 'Anillo Aurora', referencia: 'DM-001', categoria: 'anillos',
    precio: 680000, descripcion: 'Una esmeralda que captura la luz de cada nuevo comienzo.',
    material: 'Plata 925 bañada en oro', peso_esmeralda: 0.42, talla: 'Ajustable',
    unidades: 3, destacado: true, visible: true,
    fotos_producto: [{ url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=85' }],
  },
  {
    id: 'demo-2', nombre: 'Aretes Selva', referencia: 'DM-002', categoria: 'aretes',
    precio: 495000, descripcion: 'Diseño delicado inspirado en los verdes de nuestra tierra.',
    material: 'Oro amarillo de 18k', peso_esmeralda: 0.28, talla: '',
    unidades: 5, destacado: true, visible: true,
    fotos_producto: [{ url: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=85' }],
  },
  {
    id: 'demo-3', nombre: 'Dije Origen', referencia: 'DM-003', categoria: 'dijes',
    precio: 720000, descripcion: 'Una pieza para llevar cerca aquello que te hace única.',
    material: 'Oro amarillo de 18k', peso_esmeralda: 0.5, talla: '',
    unidades: 2, destacado: true, visible: true,
    fotos_producto: [{ url: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=900&q=85' }],
  },
  {
    id: 'demo-4', nombre: 'Collar Brisa', referencia: 'DM-004', categoria: 'collares',
    precio: 890000, descripcion: 'Una esmeralda seleccionada para iluminar lo cotidiano.',
    material: 'Oro amarillo de 18k', peso_esmeralda: 0.6, talla: '45 cm',
    unidades: 1, destacado: false, visible: true,
    fotos_producto: [{ url: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=85' }],
  },
]

export async function getStoreSettings() {
  if (!supabase) return defaultSettings
  const { data, error } = await supabase.from('configuracion_tienda').select('*').eq('id', 1).maybeSingle()
  if (error) throw error
  return { ...defaultSettings, ...data }
}

export async function getProducts({ admin = false } = {}) {
  if (!supabase) return demoProducts
  let query = supabase.from('productos').select('*, fotos_producto(url, orden)').order('creado_en', { ascending: false })
  if (!admin) query = query.eq('visible', true)
  const { data, error } = await query
  if (error) throw error
  return (data || []).map((product) => ({
    ...product,
    fotos_producto: (product.fotos_producto || []).sort((a, b) => a.orden - b.orden),
  }))
}

export function formatPrice(value) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)
}
