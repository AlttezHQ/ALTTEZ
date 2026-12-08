"use client";

import { useState } from "react";
import { ArrowRight, Plus, Trophy, Users } from "lucide-react";
import {
  Badge,
  Button,
  Checkbox,
  Dialog,
  DialogFooter,
  EmptyState,
  Field,
  Input,
  NativeSelect,
  Notice,
  Skeleton,
  Spinner,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
} from "../ui";
import styles from "./UiKitGallery.module.css";

const STANDINGS = [
  { team: "Atlético Barrio Norte", played: 6, won: 5, drawn: 1, lost: 0, goalsFor: 17, goalsAgainst: 4, points: 16 },
  { team: "Deportivo La Ribera", played: 6, won: 4, drawn: 1, lost: 1, goalsFor: 12, goalsAgainst: 7, points: 13 },
  { team: "Club Los Aromos", played: 6, won: 2, drawn: 2, lost: 2, goalsFor: 9, goalsAgainst: 9, points: 8 },
  { team: "Unión Vecinal", played: 6, won: 0, drawn: 1, lost: 5, goalsFor: 3, goalsAgainst: 15, points: 1 },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{title}</h2>
      {children}
    </section>
  );
}

function Cell({ caption, children }: { caption: string; children: React.ReactNode }) {
  return (
    <div className={styles.stack}>
      <p className={styles.caption}>{caption}</p>
      {children}
    </div>
  );
}

export function UiKitGallery() {
  const [controlledOpen, setControlledOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  return (
    <div className={styles.page}>
      <header>
        <h1 className={styles.title}>UI kit de Torneos</h1>
        <p className={styles.lead}>Cada componente en sus estados. Pasa el cursor, usa Tab y prueba el teclado para ver hover, foco y activo.</p>
      </header>

      <Section title="Button">
        <div className={styles.grid}>
          <Cell caption="primary: normal, deshabilitado, cargando">
            <div className={styles.row}>
              <Button>Guardar</Button>
              <Button disabled>Guardar</Button>
              <Button loading>Guardando</Button>
            </div>
          </Cell>
          <Cell caption="secondary">
            <div className={styles.row}>
              <Button variant="secondary">Cancelar</Button>
              <Button variant="secondary" disabled>Cancelar</Button>
              <Button variant="secondary" loading>Cargando</Button>
            </div>
          </Cell>
          <Cell caption="ghost">
            <div className={styles.row}>
              <Button variant="ghost">Ver detalle</Button>
              <Button variant="ghost" disabled>Ver detalle</Button>
              <Button variant="ghost" loading>Cargando</Button>
            </div>
          </Cell>
          <Cell caption="danger">
            <div className={styles.row}>
              <Button variant="danger">Eliminar torneo</Button>
              <Button variant="danger" disabled>Eliminar</Button>
              <Button variant="danger" loading>Eliminando</Button>
            </div>
          </Cell>
          <Cell caption="tamaño sm">
            <div className={styles.row}>
              <Button size="sm">Aplicar</Button>
              <Button size="sm" variant="secondary">Filtrar</Button>
              <Button size="sm" variant="ghost">Limpiar</Button>
              <Button size="sm" variant="danger">Quitar</Button>
            </div>
          </Cell>
          <Cell caption="íconos y asChild">
            <div className={styles.row}>
              <Button leadingIcon={<Plus />}>Nuevo torneo</Button>
              <Button variant="secondary" trailingIcon={<ArrowRight />}>Continuar</Button>
              <Button asChild variant="ghost" trailingIcon={<ArrowRight />}>
                <a href="#tablas">Ir a tablas</a>
              </Button>
            </div>
          </Cell>
        </div>
      </Section>

      <Section title="Campos">
        <div className={styles.grid}>
          <Field label="Nombre del torneo" hint="Así lo verán los equipos." required>
            <Input placeholder="Copa de Verano 2027" />
          </Field>
          <Field label="Nombre del torneo" error="Escribe un nombre de al menos 3 letras." required>
            <Input defaultValue="Co" />
          </Field>
          <Field label="Sede" disabled hint="Se define al crear el torneo.">
            <Input defaultValue="Cancha municipal" />
          </Field>
          <Field label="Descripción" hint="Máximo 160 caracteres.">
            <Textarea maxLength={160} showCount defaultValue="Torneo relámpago de fin de año." />
          </Field>
          <Field label="Descripción" error="La descripción no puede estar vacía.">
            <Textarea />
          </Field>
          <Field label="Categoría">
            <NativeSelect defaultValue="">
              <option value="" disabled>Elige una categoría</option>
              <option value="libre">Libre</option>
              <option value="veteranos">Veteranos</option>
            </NativeSelect>
          </Field>
          <Field label="Categoría" error="Elige una categoría para continuar.">
            <NativeSelect defaultValue="">
              <option value="" disabled>Elige una categoría</option>
              <option value="libre">Libre</option>
            </NativeSelect>
          </Field>
          <Field label="Categoría" disabled>
            <NativeSelect defaultValue="libre">
              <option value="libre">Libre</option>
            </NativeSelect>
          </Field>
          <Field label="Cupos (render prop)" hint="Número de equipos entre 4 y 32.">
            {(control) => <Input {...control} type="number" inputMode="numeric" min={4} max={32} defaultValue={8} />}
          </Field>
        </div>
        <div className={styles.grid}>
          <Cell caption="Checkbox">
            <Checkbox label="Publicar el fixture" description="Los equipos lo ven apenas lo generas." />
            <Checkbox label="Aceptar el reglamento" defaultChecked />
            <Checkbox label="Aceptar el reglamento" error="Debes aceptarlo para inscribir al equipo." />
            <Checkbox label="Opción no disponible" disabled />
            <Checkbox label="Opción fija" disabled defaultChecked />
          </Cell>
          <Cell caption="Switch">
            <Switch label="Inscripciones abiertas" description="Los equipos pueden registrarse con el enlace." />
            <Switch label="Mostrar tabla de posiciones" defaultChecked />
            <Switch label="Notificar por correo" error="Primero confirma tu correo." />
            <Switch label="Modo de prueba" disabled />
            <Switch label="Modo fijo" disabled defaultChecked />
          </Cell>
        </div>
      </Section>

      <Section title="Dialog">
        <div className={styles.row}>
          <Dialog
            trigger={<Button variant="secondary">Abrir diálogo</Button>}
            title="Cerrar inscripciones"
            description="Los equipos ya no podrán registrarse. Puedes volver a abrirlas cuando quieras."
          >
            <DialogFooter>
              <Button variant="secondary">Ahora no</Button>
              <Button>Cerrar inscripciones</Button>
            </DialogFooter>
          </Dialog>
          <Dialog
            trigger={<Button variant="secondary">Diálogo largo</Button>}
            title="Reglamento del torneo"
            description="Lee las reglas antes de generar el fixture."
          >
            <div className={styles.stack}>
              {Array.from({ length: 14 }, (_, index) => (
                <p key={index} style={{ margin: 0 }}>
                  Regla {index + 1}. Cada equipo presenta su planilla antes del primer partido y la actualiza al final de cada jornada.
                </p>
              ))}
            </div>
            <DialogFooter>
              <Button>Entendido</Button>
            </DialogFooter>
          </Dialog>
          <Button variant="danger" onClick={() => setControlledOpen(true)}>Eliminar (controlado)</Button>
          <Dialog
            open={controlledOpen}
            onOpenChange={setControlledOpen}
            title="Eliminar torneo"
            description="Se borran los equipos, el fixture y los resultados. Esta acción no se puede deshacer."
          >
            <DialogFooter>
              <Button variant="secondary" onClick={() => setControlledOpen(false)}>Cancelar</Button>
              <Button variant="danger" onClick={() => setControlledOpen(false)}>Eliminar</Button>
            </DialogFooter>
          </Dialog>
        </div>
      </Section>

      <Section title="Tabs">
        <Tabs defaultValue="equipos">
          <TabsList aria-label="Secciones del torneo">
            <TabsTrigger value="equipos">Equipos</TabsTrigger>
            <TabsTrigger value="fixture">Fixture</TabsTrigger>
            <TabsTrigger value="posiciones">Posiciones</TabsTrigger>
            <TabsTrigger value="resultados">Resultados</TabsTrigger>
            <TabsTrigger value="reglamento">Reglamento</TabsTrigger>
            <TabsTrigger value="ajustes">Ajustes</TabsTrigger>
            <TabsTrigger value="cerrado" disabled>Cerrado</TabsTrigger>
          </TabsList>
          <TabsContent value="equipos">Lista de equipos inscritos.</TabsContent>
          <TabsContent value="fixture">Jornadas y partidos.</TabsContent>
          <TabsContent value="posiciones">Tabla de posiciones.</TabsContent>
          <TabsContent value="resultados">Resultados por jornada.</TabsContent>
          <TabsContent value="reglamento">Reglas del torneo.</TabsContent>
          <TabsContent value="ajustes">Ajustes generales.</TabsContent>
        </Tabs>
      </Section>

      <Section title="Badge">
        <div className={styles.row}>
          <Badge>Borrador</Badge>
          <Badge tone="success">Inscripciones abiertas</Badge>
          <Badge tone="warning">Faltan 2 equipos</Badge>
          <Badge tone="danger">Sin cancha</Badge>
          <Badge tone="info">En curso</Badge>
          <Badge tone="signature">Campeón</Badge>
        </div>
      </Section>

      <Section title="Notice">
        <div className={styles.grid}>
          <Notice tone="info" title="Fixture en revisión">Puedes mover partidos hasta que lo publiques.</Notice>
          <Notice tone="success" title="Torneo creado">Ya puedes inscribir equipos.</Notice>
          <Notice tone="warning" title="Cupos incompletos">Con 5 equipos habrá una jornada con descanso.</Notice>
          <Notice tone="danger" title="No pudimos guardar">Revisa tu conexión e inténtalo otra vez.</Notice>
          {!dismissed && <Notice tone="info" onDismiss={() => setDismissed(true)}>Aviso sin título que se puede cerrar.</Notice>}
        </div>
      </Section>

      <Section title="EmptyState">
        <div className={styles.grid}>
          <EmptyState
            icon={<Users />}
            title="Aún no hay equipos"
            description="Invita a los equipos con el enlace de inscripción o agrégalos tú mismo para generar el fixture."
            action={<Button leadingIcon={<Plus />}>Agregar equipo</Button>}
          />
          <EmptyState
            icon={<Trophy />}
            title="Todavía no hay resultados"
            description="Cuando se juegue el primer partido, la tabla de posiciones aparecerá aquí."
            action={<Button variant="secondary">Ver fixture</Button>}
          />
        </div>
      </Section>

      <Section title="Skeleton y Spinner">
        <div className={styles.grid}>
          <div className={styles.stack} aria-busy="true">
            <Skeleton width="60%" height={24} />
            <Skeleton />
            <Skeleton width="85%" />
            <Skeleton height={96} />
          </div>
          <div className={styles.row}>
            <Skeleton circle width={48} height={48} />
            <Spinner size="sm" />
            <Spinner />
            <Spinner size="lg" />
          </div>
        </div>
      </Section>

      <Section title="Tabla">
        <div id="tablas" className={styles.stack}>
          <Table aria-label="Tabla de posiciones" stickyFirstColumn>
            <TableHead>
              <TableRow>
                <TableHeaderCell>Equipo</TableHeaderCell>
                <TableHeaderCell numeric>PJ</TableHeaderCell>
                <TableHeaderCell numeric>G</TableHeaderCell>
                <TableHeaderCell numeric>E</TableHeaderCell>
                <TableHeaderCell numeric>P</TableHeaderCell>
                <TableHeaderCell numeric>GF</TableHeaderCell>
                <TableHeaderCell numeric>GC</TableHeaderCell>
                <TableHeaderCell numeric>Pts</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {STANDINGS.map((row) => (
                <TableRow key={row.team}>
                  <TableHeaderCell scope="row">{row.team}</TableHeaderCell>
                  <TableCell numeric>{row.played}</TableCell>
                  <TableCell numeric>{row.won}</TableCell>
                  <TableCell numeric>{row.drawn}</TableCell>
                  <TableCell numeric>{row.lost}</TableCell>
                  <TableCell numeric>{row.goalsFor}</TableCell>
                  <TableCell numeric>{row.goalsAgainst}</TableCell>
                  <TableCell numeric>{row.points}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Section>
    </div>
  );
}
