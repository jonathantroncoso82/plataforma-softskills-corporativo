import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  CircularProgress,
  Alert,
  Box,
  Chip,
  Pagination,
  Stack,
  Grid,
  Card,
  CardContent,
  CardHeader,
} from '@mui/material';
import { Add, Edit, Delete, Download, Visibility, RefreshCw } from '@mui/icons-material';
import { relatorioService } from '../services/relatorio.service';
import { useAuth } from '../hooks/useAuth';

interface IRelatorio {
  id: string;
  funcionario_id: string;
  ciclo_id: string;
  perfil_id?: string;
  titulo: string;
  descricao: string;
  tipo_relatorio: 'desempenho' | 'desenvolvimento' | 'potencial' | 'customizado';
  status: 'rascunho' | 'finalizado' | 'aprovado' | 'entregue';
  data_geracao: string;
  criado_em: string;
  atualizado_em: string;
}

export const RelatoriosPage: React.FC = () => {
  const { user } = useAuth();
  const [relatorios, setRelatorios] = useState<IRelatorio[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [pageSize] = useState(10);
  const [formData, setFormData] = useState<Partial<IRelatorio>>({
    titulo: '',
    descricao: '',
    tipo_relatorio: 'desempenho',
    status: 'rascunho',
  });

  useEffect(() => {
    carregarRelatorios();
  }, [page]);

  const carregarRelatorios = async () => {
    setLoading(true);
    setError(null);
    try {
      const skip = (page - 1) * pageSize;
      const response = await relatorioService.listarRelatorios(skip, pageSize);
      setRelatorios(response.data);
      setTotalPages(Math.ceil(response.total / pageSize));
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar relatórios');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (relatorio?: IRelatorio) => {
    if (relatorio) {
      setEditingId(relatorio.id);
      setFormData(relatorio);
    } else {
      setEditingId(null);
      setFormData({
        titulo: '',
        descricao: '',
        tipo_relatorio: 'desempenho',
        status: 'rascunho',
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingId(null);
    setFormData({});
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      if (editingId) {
        await relatorioService.atualizarRelatorio(editingId, formData as Partial<IRelatorio>);
      } else {
        await relatorioService.criarRelatorio(formData as IRelatorio);
      }
      await carregarRelatorios();
      handleCloseDialog();
    } catch (err: any) {
      setError(err.message || 'Erro ao salvar relatório');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Tem certeza que deseja deletar este relatório?')) {
      try {
        setLoading(true);
        await relatorioService.deletarRelatorio(id);
        await carregarRelatorios();
      } catch (err: any) {
        setError(err.message || 'Erro ao deletar relatório');
      } finally {
        setLoading(false);
      }
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
      rascunho: 'default',
      finalizado: 'info',
      aprovado: 'success',
      entregue: 'primary',
    };
    return colors[status] || 'default';
  };

  const getTipoRelatorioLabel = (tipo: string) => {
    const labels: Record<string, string> = {
      desempenho: 'Desempenho',
      desenvolvimento: 'Desenvolvimento',
      potencial: 'Potencial',
      customizado: 'Customizado',
    };
    return labels[tipo] || tipo;
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Stack direction="row" spacing={2} justifyContent="space-between" alignItems="center">
          <h1>Relatórios</h1>
          <Stack direction="row" spacing={2}>
            <Button
              variant="outlined"
              startIcon={<RefreshCw />}
              onClick={carregarRelatorios}
              disabled={loading}
            >
              Atualizar
            </Button>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => handleOpenDialog()}
              disabled={loading}
            >
              Novo Relatório
            </Button>
          </Stack>
        </Stack>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {loading && !relatorios.length ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                  <TableCell>Título</TableCell>
                  <TableCell>Tipo</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Data Geração</TableCell>
                  <TableCell align="right">Ações</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {relatorios.map((relatorio) => (
                  <TableRow key={relatorio.id} hover>
                    <TableCell>{relatorio.titulo}</TableCell>
                    <TableCell>{getTipoRelatorioLabel(relatorio.tipo_relatorio)}</TableCell>
                    <TableCell>
                      <Chip
                        label={relatorio.status}
                        color={getStatusColor(relatorio.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      {new Date(relatorio.data_geracao).toLocaleDateString('pt-BR')}
                    </TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={1} justifyContent="flex-end">
                        <Button
                          size="small"
                          variant="text"
                          startIcon={<Visibility />}
                          onClick={() => handleOpenDialog(relatorio)}
                        >
                          Ver
                        </Button>
                        {user?.role === 'admin' && (
                          <>
                            <Button
                              size="small"
                              variant="text"
                              startIcon={<Edit />}
                              onClick={() => handleOpenDialog(relatorio)}
                            >
                              Editar
                            </Button>
                            <Button
                              size="small"
                              variant="text"
                              color="error"
                              startIcon={<Delete />}
                              onClick={() => handleDelete(relatorio.id)}
                            >
                              Deletar
                            </Button>
                          </>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
            <Pagination
              count={totalPages}
              page={page}
              onChange={(e, value) => setPage(value)}
              color="primary"
            />
          </Box>
        </>
      )}

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>{editingId ? 'Editar Relatório' : 'Novo Relatório'}</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Stack spacing={2}>
            <TextField
              label="Título"
              fullWidth
              value={formData.titulo || ''}
              onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
            />
            <TextField
              label="Descrição"
              fullWidth
              multiline
              rows={3}
              value={formData.descricao || ''}
              onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
            />
            <FormControl fullWidth>
              <InputLabel>Tipo de Relatório</InputLabel>
              <Select
                value={formData.tipo_relatorio || 'desempenho'}
                onChange={(e) => setFormData({ ...formData, tipo_relatorio: e.target.value as any })}
              >
                <MenuItem value="desempenho">Desempenho</MenuItem>
                <MenuItem value="desenvolvimento">Desenvolvimento</MenuItem>
                <MenuItem value="potencial">Potencial</MenuItem>
                <MenuItem value="customizado">Customizado</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                value={formData.status || 'rascunho'}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
              >
                <MenuItem value="rascunho">Rascunho</MenuItem>
                <MenuItem value="finalizado">Finalizado</MenuItem>
                <MenuItem value="aprovado">Aprovado</MenuItem>
                <MenuItem value="entregue">Entregue</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancelar</Button>
          <Button onClick={handleSave} variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={24} /> : editingId ? 'Atualizar' : 'Criar'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default RelatoriosPage;
