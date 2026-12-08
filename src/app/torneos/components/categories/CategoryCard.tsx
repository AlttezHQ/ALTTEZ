import {
  Activity,
  AlertTriangle,
  BarChart3,
  Calendar,
  CircleHelp,
  Clock3,
  LayoutGrid,
  Settings,
  TimerReset,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Badge, Button, Notice } from "../../ui";
import type { BadgeTone } from "../../ui";
import type {
  CategoryActionViewModel,
  CategoryAlertViewModel,
  CategoryCardViewModel,
  CategoryMetricViewModel,
} from "../../domain/categories/categoryTypes";
import styles from "./CategoryCard.module.css";
import { CATEGORY_STATE_THEME } from "./categoryStateTheme";

const METRIC_ICON: Record<CategoryMetricViewModel["icon"], LucideIcon> = {
  teams: Users,
  groups: LayoutGrid,
  played: Activity,
  pending: TimerReset,
};

const ACTION_ICON: Record<CategoryActionViewModel["icon"], LucideIcon> = {
  table: BarChart3,
  groups: LayoutGrid,
  calendar: Calendar,
  teams: Users,
  review: AlertTriangle,
  settings: Settings,
};

const ALERT_TONE: Record<CategoryAlertViewModel["severity"], "warning" | "danger" | "info"> = {
  critical: "danger",
  high: "danger",
  medium: "warning",
  low: "info",
};

type CategoryCardProps = {
  category: CategoryCardViewModel;
  onNavigate?: (mod: string) => void;
};

export default function CategoryCard({ category, onNavigate }: CategoryCardProps) {
  const stateTheme = category.badge.state
    ? CATEGORY_STATE_THEME[category.badge.state]
    : { tone: "neutral" as BadgeTone, icon: CircleHelp };
  const StateIcon = stateTheme.icon;
  const highlightAlert = category.highlightAlert;

  return (
    <article className={styles.card}>
      <header className={styles.head}>
        <div className={styles.categoryName}>
          <h2 className={styles.title}>{category.name}</h2>
          <p className={styles.subtitle}>{category.subtitle}</p>
        </div>
        <Badge tone={stateTheme.tone} icon={<StateIcon />}>
          {category.badge.label}
        </Badge>
      </header>

      <dl className={styles.metrics} aria-label={`Estadísticas de ${category.name}`}>
        {category.metrics.map((metric) => {
          const Icon = METRIC_ICON[metric.icon];
          return (
            <div className={styles.metric} key={metric.id}>
              <dt>{metric.label}</dt>
              <dd className={styles.metricValue}>
                <Icon aria-hidden="true" />
                <span>{metric.value}</span>
              </dd>
            </div>
          );
        })}
      </dl>

      <section className={styles.activity} aria-label={category.activity.label}>
        <h3 className={styles.activityLabel}>
          <Clock3 aria-hidden="true" />
          {category.activity.label}
        </h3>
        {category.activity.isEmpty ? (
          <p className={styles.activityEmpty}>{category.activity.title}</p>
        ) : (
          <div className={styles.activityRow}>
            <p className={styles.activityMain} title={category.activity.title}>
              {category.activity.title}
            </p>
            <p className={styles.activityMeta}>
              <span>{category.activity.day}</span>
              <span aria-hidden="true">·</span>
              <span>{category.activity.time}</span>
            </p>
          </div>
        )}
      </section>

      {highlightAlert ? (
        <Notice
          tone={ALERT_TONE[highlightAlert.severity]}
          title={highlightAlert.title}
          className={styles.operationalNotice}
        >
          <p className={styles.alertDescription}>{highlightAlert.description}</p>
          <Button
            className={styles.alertAction}
            variant="ghost"
            size="sm"
            trailingIcon={<AlertTriangle />}
            onClick={() => onNavigate?.(highlightAlert.target)}
          >
            {highlightAlert.actionLabel}
          </Button>
        </Notice>
      ) : (
        <Notice tone="success" title="Operación estable" className={styles.operationalNotice}>
          Sin incidencias críticas por ahora.
        </Notice>
      )}

      <nav className={styles.actions} aria-label={`Acciones para ${category.name}`}>
        {category.quickActions.map((action) => {
          const Icon = ACTION_ICON[action.icon];
          return (
            <Button
              key={action.id}
              variant="secondary"
              className={styles.action}
              leadingIcon={<Icon />}
              onClick={() => onNavigate?.(action.target)}
            >
              {action.label}
            </Button>
          );
        })}
      </nav>
    </article>
  );
}
