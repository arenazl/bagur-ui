/**
 * GeoRef Argentina API Service
 * API oficial de Datos Abiertos de Argentina para consultar provincias, departamentos, municipios y localidades
 * Docs: https://apis.datos.gob.ar/georef/api/
 */

const GEOREF_BASE_URL = 'https://apis.datos.gob.ar/georef/api';

interface GeoRefProvincia {
  id: string;
  nombre: string;
}

interface GeoRefDepartamento {
  id: string;
  nombre: string;
  provincia: {
    id: string;
    nombre: string;
  };
}

interface GeoRefMunicipio {
  id: string;
  nombre: string;
  provincia: {
    id: string;
    nombre: string;
  };
}

interface GeoRefLocalidad {
  id: string;
  nombre: string;
  departamento: {
    id: string;
    nombre: string;
  };
  provincia: {
    id: string;
    nombre: string;
  };
}

interface GeoRefDireccion {
  nomenclatura: string;
  calle: {
    nombre: string;
  };
  altura: {
    valor: number | null;
  };
  ubicacion: {
    lat: number;
    lon: number;
  };
}

interface GeoRefResponse<T> {
  cantidad: number;
  inicio: number;
  total: number;
  parametros: Record<string, any>;
  [key: string]: T[] | number | Record<string, any>;
}

// Cache para evitar llamadas repetidas
const cache: Record<string, { data: any; timestamp: number }> = {};
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutos

async function fetchWithCache<T>(url: string, cacheKey: string): Promise<T> {
  const now = Date.now();
  const cached = cache[cacheKey];

  if (cached && (now - cached.timestamp) < CACHE_DURATION) {
    return cached.data;
  }

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`GeoRef API error: ${response.status}`);
  }

  const data = await response.json();
  cache[cacheKey] = { data, timestamp: now };
  return data;
}

export const georefAPI = {
  /**
   * Obtener todas las provincias de Argentina
   */
  getProvincias: async (): Promise<GeoRefProvincia[]> => {
    const url = `${GEOREF_BASE_URL}/provincias?campos=id,nombre&max=30&orden=nombre`;
    const response = await fetchWithCache<GeoRefResponse<GeoRefProvincia>>(url, 'provincias');
    return (response.provincias as GeoRefProvincia[]) || [];
  },

  /**
   * Obtener departamentos/partidos de una provincia
   * @param provinciaId ID de la provincia (puede ser nombre o ID numérico)
   */
  getDepartamentos: async (provinciaId: string): Promise<GeoRefDepartamento[]> => {
    const url = `${GEOREF_BASE_URL}/departamentos?provincia=${encodeURIComponent(provinciaId)}&campos=id,nombre&max=150&orden=nombre`;
    const cacheKey = `departamentos_${provinciaId}`;
    const response = await fetchWithCache<GeoRefResponse<GeoRefDepartamento>>(url, cacheKey);
    return (response.departamentos as GeoRefDepartamento[]) || [];
  },

  /**
   * Obtener municipios de una provincia
   * @param provinciaId ID o nombre de la provincia
   */
  getMunicipios: async (provinciaId: string): Promise<GeoRefMunicipio[]> => {
    const url = `${GEOREF_BASE_URL}/municipios?provincia=${encodeURIComponent(provinciaId)}&campos=id,nombre&max=200&orden=nombre`;
    const cacheKey = `municipios_${provinciaId}`;
    const response = await fetchWithCache<GeoRefResponse<GeoRefMunicipio>>(url, cacheKey);
    return (response.municipios as GeoRefMunicipio[]) || [];
  },

  /**
   * Obtener localidades de un departamento o provincia
   * @param params Filtros opcionales
   */
  getLocalidades: async (params: {
    provinciaId?: string;
    departamentoId?: string;
    municipioId?: string;
    max?: number;
  }): Promise<GeoRefLocalidad[]> => {
    const queryParams = new URLSearchParams();
    queryParams.append('campos', 'id,nombre,departamento,provincia');
    queryParams.append('max', String(params.max || 100));
    queryParams.append('orden', 'nombre');

    if (params.provinciaId) {
      queryParams.append('provincia', params.provinciaId);
    }
    if (params.departamentoId) {
      queryParams.append('departamento', params.departamentoId);
    }
    if (params.municipioId) {
      queryParams.append('municipio', params.municipioId);
    }

    const url = `${GEOREF_BASE_URL}/localidades?${queryParams.toString()}`;
    const cacheKey = `localidades_${JSON.stringify(params)}`;
    const response = await fetchWithCache<GeoRefResponse<GeoRefLocalidad>>(url, cacheKey);
    return (response.localidades as GeoRefLocalidad[]) || [];
  },

  /**
   * Buscar direcciones (calles) en una ubicación específica
   * @param direccion Texto de la dirección a buscar
   * @param provincia Nombre o ID de la provincia (opcional)
   * @param departamento Nombre o ID del departamento (opcional)
   */
  buscarDirecciones: async (
    direccion: string,
    provincia?: string,
    departamento?: string
  ): Promise<GeoRefDireccion[]> => {
    if (!direccion || direccion.length < 3) return [];

    const queryParams = new URLSearchParams();
    queryParams.append('direccion', direccion);
    queryParams.append('max', '10');

    if (provincia) {
      queryParams.append('provincia', provincia);
    }
    if (departamento) {
      queryParams.append('departamento', departamento);
    }

    const url = `${GEOREF_BASE_URL}/direcciones?${queryParams.toString()}`;
    // No cache for address searches (too dynamic)
    const response = await fetch(url);
    if (!response.ok) {
      return [];
    }
    const data = await response.json();
    return (data.direcciones as GeoRefDireccion[]) || [];
  },

  /**
   * Buscar calles por nombre
   * @param nombre Nombre de la calle
   * @param provincia Provincia donde buscar
   * @param max Máximo de resultados
   */
  buscarCalles: async (
    nombre: string,
    provincia?: string,
    max: number = 10
  ): Promise<{ id: string; nombre: string; nomenclatura: string }[]> => {
    if (!nombre || nombre.length < 2) return [];

    const queryParams = new URLSearchParams();
    queryParams.append('nombre', nombre);
    queryParams.append('max', String(max));
    queryParams.append('campos', 'id,nombre,nomenclatura');

    if (provincia) {
      queryParams.append('provincia', provincia);
    }

    const url = `${GEOREF_BASE_URL}/calles?${queryParams.toString()}`;
    const response = await fetch(url);
    if (!response.ok) {
      return [];
    }
    const data = await response.json();
    return data.calles || [];
  },
};

// Types exports
export type {
  GeoRefProvincia,
  GeoRefDepartamento,
  GeoRefMunicipio,
  GeoRefLocalidad,
  GeoRefDireccion
};
