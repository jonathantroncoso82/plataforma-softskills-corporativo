import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Button } from '../../components/ui/Button';
import { testesService } from '../../services/testesService';
import api from '../../config/api';

export function FormTeste() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    titulo: '',
    descricao: '',
    categoria_id: '',
    tempo_limite_minutos: '',
    instrucoes: '',
  });
  const [categorias, setCategorias] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/categorias-testes').then(r => setCategorias(r.data)).catch(() => {});
    if (isEdit && id) {
      testesService.buscarPorId(id).then(t => {
        setForm({
          titulo: t.titulo || '',
          descricao: t.descricao || '',
          categoria_id: t.categoria_id || '',
          tempo_limite_minutos: t.tempo_limite_minutos ? String(t.tempo_limite_minutos) : '',
          instrucoes: t.instrucoes || '',
        });
      });
    }
  }, [id, isEdit]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = {
        ...form,
        tempo_limite_minutos: form.tempo_limite_minutos ? Number(form.tempo_limite_minutos) : null,
      };
      if (isEdit && id) {
        await testesService.atualizar(id, payload);
      } else {
        await testesService.criar(payload);
      }
      navigate('/testes');
    } catch (e: any) {
      setError(e?.response?.data?.error || 'Erro ao salvar teste');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">{isEdit ? 'Editar Teste' : 'Novo Teste'}</h1>
        <p className="text-gray-500 text-sm mt-1">Preencha as informações do teste de soft skills</p>
      </div>
      <Card>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>}
          <Input label="Título" name="titulo" value={form.titulo} onChange={handleChange} required placeholder="Ex: Âncora de Carreira" />
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Descrição</label>
            <textarea name="descricao" value={form.descricao} onChange={handleChange} rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Descreva o objetivo deste teste..." />
          </div>
          <Select label="Categoria" name="categoria_id" value={form.categoria_id} onChange={handleChange} required>
            <option value="">Selecione uma categoria</option>
            {categorias.map((c: any) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </Select>
          <Input label="Tempo Limite (minutos)" name="tempo_limite_minutos" type="number" min="1"
            value={form.tempo_limite_minutos} onChange={handleChange} placeholder="Ex: 30 (opcional)" />
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Instruções</label>
            <textarea name="instrucoes" value={form.instrucoes} onChange={handleChange} rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Instruções que serão exibidas ao participante..." />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => navigate('/testes')}>Cancelar</Button>
            <Button type="submit" loading={loading}>{isEdit ? 'Salvar Alterações' : 'Criar Teste'}</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
