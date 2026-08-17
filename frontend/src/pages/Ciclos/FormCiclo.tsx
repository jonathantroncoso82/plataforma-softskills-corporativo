import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { ciclosService } from '../../services/ciclosService';

interface FormData {
  nome: string;
  descricao: string;
  data_inicio: string;
  data_fim: string;
}

const empty: FormData = { nome: '', descricao: '', data_inicio: '', data_fim: '' };

export default function FormCiclo() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const [form, setForm] = useState<FormData>(empty);
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [saving, setSaving] = useState(false);
  const [loadingData, setLoadingData] = useState(isEdit);

  useEffect(() => {
    if (!isEdit || !id) return;
    ciclosService.buscarPorId(id).then((c) => {
      setForm({
        nome: c.nome || '',
        descricao: c.descricao || '',
        data_inicio: c.data_inicio ? c.data_inicio.substring(0, 10) : '',
        data_fim: c.data_fim ? c.data_fim.substring(0, 10) : '',
      });
      setLoadingData(false);
    }).catch(() => setLoadingData(false));
  }, [id, isEdit]);

  function validate(): boolean {
    const e: Partial<FormData> = {};
    if (!form.nome.trim()) e.nome = 'Nome é obrigatório';
    if (!form.data_inicio) e.data_inicio = 'Data de início é obrigatória';
    if (!form.data_fim) e.data_fim = 'Data de término é obrigatória';
    if (form.data_inicio && form.data_fim && form.data_fim < form.data_inicio) {
      e.data_fim = 'Data de término deve ser após a data de início';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      if (isEdit && id) {
        await ciclosService.atualizar(id, form);
      } else {
        await ciclosService.criar(form);
      }
      navigate('/ciclos');
    } catch (err: any) {
      alert(err?.response?.data?.error || 'Erro ao salvar ciclo');
    } finally {
      setSaving(false);
    }
  }

  function handleChange(field: keyof FormData, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  if (loadingData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {isEdit ? 'Editar Ciclo de Avaliação' : 'Novo Ciclo de Avaliação'}
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          {isEdit ? 'Atualize as informações do ciclo' : 'Crie um novo ciclo de avaliações'}
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <Input
            label="Nome do Ciclo"
            name="nome"
            value={form.nome}
            onChange={(e) => handleChange('nome', e.target.value)}
            error={errors.nome}
            placeholder="Ex: Avaliação de Perfil DISC - 2024/T1"
            required
          />

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Descrição</label>
            <textarea
              rows={3}
              value={form.descricao}
              onChange={(e) => handleChange('descricao', e.target.value)}
              placeholder="Descreva o objetivo deste ciclo de avaliação..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none transition focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Data de Início"
              name="data_inicio"
              type="date"
              value={form.data_inicio}
              onChange={(e) => handleChange('data_inicio', e.target.value)}
              error={errors.data_inicio}
              required
            />
            <Input
              label="Data de Término"
              name="data_fim"
              type="date"
              value={form.data_fim}
              onChange={(e) => handleChange('data_fim', e.target.value)}
              error={errors.data_fim}
              required
            />
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/ciclos')}
              disabled={saving}
            >
              Cancelar
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Salvando...' : isEdit ? 'Salvar Alterações' : 'Criar Ciclo'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
