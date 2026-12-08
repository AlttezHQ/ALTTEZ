import { BarChart2, Settings, Trophy } from "lucide-react";
import { Field, NativeSelect, Tabs, TabsList, TabsTrigger } from "../../ui";
import styles from "./Fixtures.module.css";

const tabs = [
  { id: "fixture", label: "Fixture", icon: Trophy },
  { id: "programacion", label: "Programación", icon: Settings },
  { id: "tabla", label: "Tabla", icon: BarChart2 },
];

export default function FixturesHeader({
  categories,
  activeCategory,
  activeTab,
  onCategoryChange,
  onTabChange,
}) {
  return (
    <div className={styles.headerRow}>
      <Field label="Categoría" className={styles.categoryField}>
        <NativeSelect
          value={activeCategory || ""}
          onChange={(event) => onCategoryChange(event.target.value)}
        >
          {categories.map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </NativeSelect>
      </Field>
      <Tabs value={activeTab} onValueChange={onTabChange}>
        <TabsList aria-label="Vista de partidos" className={styles.tabs}>
          {tabs.map(({ id, label, icon: Icon }) => (
            <TabsTrigger key={id} value={id}>
              <Icon aria-hidden="true" size={16} />
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  );
}
