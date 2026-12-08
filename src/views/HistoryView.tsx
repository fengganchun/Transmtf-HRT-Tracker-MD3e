import React, { useMemo, useState } from 'react';
import { Layers, Check, ChevronRight } from 'lucide-react';
import { useTranslation } from '../contexts/LanguageContext';
import { formatDate, formatTime, getRouteIcon } from '../utils/helpers';
import { DoseEvent, Route as RouteEnum, Ester, ExtraKey, getToE2Factor, isAntiandrogen } from '../../logic';

interface HistoryViewProps {
  events: DoseEvent[];
  onAddEvent: () => void;
  onEditEvent: (event: DoseEvent) => void;
  onBatchAdd: () => void;
}

type RouteFilter = 'all' | 'injection' | 'oral_sl' | 'transdermal';

const HistoryView: React.FC<HistoryViewProps> = ({ events, onEditEvent, onBatchAdd }) => {
  const { t, lang } = useTranslation();
  const [filter, setFilter] = useState<RouteFilter>('all');

  const filteredEvents = useMemo(() => {
    if (filter === 'all') return events;
    return events.filter(ev => {
      if (filter === 'injection') return ev.route === RouteEnum.injection;
      if (filter === 'oral_sl') return ev.route === RouteEnum.oral || ev.route === RouteEnum.sublingual;
      return ev.route === RouteEnum.gel || ev.route === RouteEnum.patchApply || ev.route === RouteEnum.patchRemove;
    });
  }, [events, filter]);

  const groupedEvents = useMemo(() => {
    const sorted = [...filteredEvents].sort((a, b) => b.timeH - a.timeH);
    const groups: Record<string, DoseEvent[]> = {};
    sorted.forEach(e => {
      const d = formatDate(new Date(e.timeH * 3600000), lang);
      if (!groups[d]) groups[d] = [];
      groups[d].push(e);
    });
    return groups;
  }, [filteredEvents, lang]);

  const allLabel = lang === 'zh' || lang === 'zh-TW' ? '全部' : lang === 'ja' ? 'すべて' : 'All';
  const filterOptions: { id: RouteFilter; label: string }[] = [
    { id: 'all', label: allLabel },
    { id: 'injection', label: t('route.injection') },
    { id: 'oral_sl', label: `${t('route.oral')} / ${t('route.sublingual')}` },
    { id: 'transdermal', label: `${t('route.gel')} / ${t('route.patchApply')}` },
  ];

  return (
    <div className="relative space-y-4 pt-5 pb-16 px-4 max-w-4xl mx-auto">
      {/* Top App Bar */}
      <div className="flex items-center justify-between gap-3 py-1">
        <h2 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--md-on-surface)' }}>
          {t('timeline.title')}
        </h2>
        <button
          type="button"
          onClick={onBatchAdd}
          className="inline-flex items-center justify-center gap-2 px-5 h-10 rounded-full text-sm font-medium whitespace-nowrap transition-all active:scale-95"
          style={{
            background: 'var(--md-secondary-container)',
            color: 'var(--md-on-secondary-container)',
          }}
        >
          <Layers size={16} />
          <span>{t('batch.title')}</span>
        </button>
      </div>

      {/* MD3 8px-radius Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-1">
        {filterOptions.map(opt => {
          const selected = filter === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFilter(opt.id)}
              aria-pressed={selected}
              className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-all active:scale-95"
              style={selected ? {
                background: 'var(--md-secondary-container)',
                color: 'var(--md-on-secondary-container)',
              } : {
                background: 'transparent',
                color: 'var(--md-on-surface-variant)',
                border: '1px solid var(--md-outline)',
              }}
            >
              {selected && <Check size={14} strokeWidth={2.5} />}
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>

      {Object.keys(groupedEvents).length === 0 && (
        <div className="text-center py-12 rounded-[28px]"
          style={{ color: 'var(--md-on-surface-variant)', background: 'var(--md-surface-container-low)' }}>
          <p className="text-sm">{t('timeline.empty')}</p>
        </div>
      )}

      {Object.entries(groupedEvents).map(([date, items]) => (
        <section key={date} className="space-y-2">
          {/* External Section Header */}
          <div className="flex items-center justify-between px-1">
            <span className="text-sm font-medium" style={{ color: 'var(--md-on-surface-variant)' }}>{date}</span>
            <span className="text-xs" style={{ color: 'var(--md-on-surface-variant)' }}>{items.length}</span>
          </div>

          {/* Segmented List */}
          <div className="md-segmented-list">
            {(items as DoseEvent[]).map(ev => {
              const iconBg =
                ev.route === RouteEnum.injection ? 'var(--md-primary-container)' :
                isAntiandrogen(ev.ester) ? 'var(--md-tertiary-container)' :
                'var(--md-secondary-container)';
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => onEditEvent(ev)}
                  className="md-segmented-row w-full text-left px-4 py-3 flex items-center gap-3.5 cursor-pointer"
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: iconBg }}
                  >
                    {getRouteIcon(ev.route)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-[15px] truncate" style={{ color: 'var(--md-on-surface)' }}>
                      {ev.route === RouteEnum.patchRemove ? t('route.patchRemove') : t(`ester.${ev.ester}`)}
                    </div>
                    <div className="text-xs truncate mt-0.5" style={{ color: 'var(--md-on-surface-variant)' }}>
                      <span>{t(`route.${ev.route}`)}</span>
                      {ev.extras[ExtraKey.releaseRateUGPerDay] ? (
                        <span>{` · ${ev.extras[ExtraKey.releaseRateUGPerDay]} µg/d`}</span>
                      ) : ev.route !== RouteEnum.patchRemove ? (
                        <>
                          <span>{` · ${ev.doseMG.toFixed(2)} mg`}</span>
                          {ev.ester !== Ester.E2 && !isAntiandrogen(ev.ester) && (
                            <span>{` (${(ev.doseMG * getToE2Factor(ev.ester)).toFixed(2)} mg E2)`}</span>
                          )}
                        </>
                      ) : null}
                    </div>
                  </div>
                  <span className="font-mono text-xs shrink-0" style={{ color: 'var(--md-on-surface-variant)' }}>
                    {formatTime(new Date(ev.timeH * 3600000))}
                  </span>
                  <ChevronRight size={18} className="shrink-0" style={{ color: 'var(--md-on-surface-variant)' }} />
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
};

export default HistoryView;
