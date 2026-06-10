import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/api';
import { api } from '@/services/api';

interface ReporteFiltros {
  urgenciaId?: string;
  fechaDesde: string;
  fechaHasta: string;
  franjaHoraria?: string;
  agruparPor?: string;
}

export function useReporteHistorico(filtros: ReporteFiltros | null) {
  const key = filtros ? JSON.stringify(filtros) : '';
  return useQuery({
    queryKey: QUERY_KEYS.reportes(key),
    queryFn: () => api.reportes.getHistorico(filtros!),
    enabled: Boolean(filtros?.fechaDesde && filtros?.fechaHasta),
    retry: false,
  });
}
