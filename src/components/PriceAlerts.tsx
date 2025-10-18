import { useEffect, useState } from 'react';
import { Bell, Plus, Trash2, Check, AlertCircle } from 'lucide-react';
import { supabase, PriceAlert } from '../lib/supabase';
import { formatPrice } from '../services/bitcoinService';

interface PriceAlertsProps {
  currentPrice: number;
}

export function PriceAlerts({ currentPrice }: PriceAlertsProps) {
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [targetPrice, setTargetPrice] = useState('');
  const [alertType, setAlertType] = useState<'above' | 'below'>('above');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAlerts();
  }, []);

  useEffect(() => {
    checkAlerts();
  }, [currentPrice, alerts]);

  const loadAlerts = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('price_alerts')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAlerts(data || []);
    } catch (error) {
      console.error('Error loading alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkAlerts = async () => {
    const untriggeredAlerts = alerts.filter(alert => !alert.is_triggered);

    for (const alert of untriggeredAlerts) {
      const shouldTrigger =
        (alert.alert_type === 'above' && currentPrice >= alert.target_price) ||
        (alert.alert_type === 'below' && currentPrice <= alert.target_price);

      if (shouldTrigger) {
        await supabase
          .from('price_alerts')
          .update({ is_triggered: true, triggered_at: new Date().toISOString() })
          .eq('id', alert.id);

        setAlerts(prev =>
          prev.map(a =>
            a.id === alert.id
              ? { ...a, is_triggered: true, triggered_at: new Date().toISOString() }
              : a
          )
        );
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const price = parseFloat(targetPrice);
    if (isNaN(price) || price <= 0) {
      return;
    }

    try {
      const { data, error } = await supabase
        .from('price_alerts')
        .insert([
          {
            target_price: price,
            alert_type: alertType,
            note: note || null,
          },
        ])
        .select()
        .maybeSingle();

      if (error) throw error;
      if (data) {
        setAlerts([data, ...alerts]);
      }

      setTargetPrice('');
      setNote('');
      setShowForm(false);
    } catch (error) {
      console.error('Error creating alert:', error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from('price_alerts')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setAlerts(alerts.filter(alert => alert.id !== id));
    } catch (error) {
      console.error('Error deleting alert:', error);
    }
  };

  const activeAlerts = alerts.filter(a => !a.is_triggered);
  const triggeredAlerts = alerts.filter(a => a.is_triggered);

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Bell className="w-6 h-6 text-orange-500" />
          Price Alerts
        </h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors shadow-md"
        >
          <Plus className="w-4 h-4" />
          New Alert
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 bg-orange-50 rounded-xl">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Alert Type
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setAlertType('above')}
                  className={`flex-1 px-4 py-2 rounded-lg font-medium transition-all ${
                    alertType === 'above'
                      ? 'bg-green-500 text-white shadow-md'
                      : 'bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Above
                </button>
                <button
                  type="button"
                  onClick={() => setAlertType('below')}
                  className={`flex-1 px-4 py-2 rounded-lg font-medium transition-all ${
                    alertType === 'below'
                      ? 'bg-red-500 text-white shadow-md'
                      : 'bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Below
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target Price (USD)
              </label>
              <input
                type="number"
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                placeholder="e.g., 100000"
                step="0.01"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Note (optional)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Why are you setting this alert?"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>

            <button
              type="submit"
              className="w-full px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium shadow-md"
            >
              Create Alert
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-gray-100 rounded-lg"></div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {activeAlerts.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                Active Alerts
              </h3>
              <div className="space-y-2">
                {activeAlerts.map((alert) => (
                  <AlertCard
                    key={alert.id}
                    alert={alert}
                    currentPrice={currentPrice}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            </div>
          )}

          {triggeredAlerts.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                Triggered Alerts
              </h3>
              <div className="space-y-2">
                {triggeredAlerts.map((alert) => (
                  <AlertCard
                    key={alert.id}
                    alert={alert}
                    currentPrice={currentPrice}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            </div>
          )}

          {alerts.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No alerts set yet. Create one to get started!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

interface AlertCardProps {
  alert: PriceAlert;
  currentPrice: number;
  onDelete: (id: string) => void;
}

function AlertCard({ alert, currentPrice, onDelete }: AlertCardProps) {
  const percentage = ((alert.target_price - currentPrice) / currentPrice) * 100;
  const isAbove = alert.alert_type === 'above';

  return (
    <div
      className={`p-4 rounded-lg border-2 transition-all ${
        alert.is_triggered
          ? 'bg-green-50 border-green-500'
          : 'bg-gray-50 border-gray-200 hover:border-orange-300'
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            {alert.is_triggered ? (
              <Check className="w-5 h-5 text-green-600" />
            ) : (
              <Bell className="w-5 h-5 text-gray-400" />
            )}
            <span className="font-semibold text-gray-900">
              {isAbove ? 'Above' : 'Below'} {formatPrice(alert.target_price)}
            </span>
            {!alert.is_triggered && (
              <span
                className={`text-sm px-2 py-0.5 rounded ${
                  isAbove ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}
              >
                {Math.abs(percentage).toFixed(1)}%
              </span>
            )}
          </div>
          {alert.note && (
            <p className="text-sm text-gray-600 mt-1">{alert.note}</p>
          )}
          <p className="text-xs text-gray-500 mt-2">
            {alert.is_triggered && alert.triggered_at
              ? `Triggered ${new Date(alert.triggered_at).toLocaleDateString()}`
              : `Created ${new Date(alert.created_at).toLocaleDateString()}`}
          </p>
        </div>
        <button
          onClick={() => onDelete(alert.id)}
          className="text-gray-400 hover:text-red-500 transition-colors p-1"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
