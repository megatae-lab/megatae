import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, ArrowLeft, Eye, EyeOff, KeyRound, Loader, Wand2 } from "lucide-react";
import { api } from "../../lib/api.js";
import { getAdminUser } from "../../lib/auth.js";
import type { EstadoRegistro, HistorialRegistroItem, RegistroRecargasDetalle } from "../../types.js";
import {
  ESTADO_REGISTRO_COLOR,
  fmtDate,
  masde24h,
  puedeVerRecargas,
} from "./registrosRecargasUi.js";

// Detalle de un registro de negocio para recargas (sin cobro por ahora: del
// estado Nuevo se envían accesos o se cancela). La contraseña que captura
// el admin solo vive en el estado de este componente: se manda a la API una
// vez, la API la incluye en el correo y la descarta. Nunca se vuelve a
// mostrar (no hay de dónde leerla).

const ESTADO_SINGULAR: Record<EstadoRegistro, string> = {
  RECIBIDO: "Nuevo",
  REVISION_PAGO: "En revisión",
  PAGO_RECHAZADO: "Pago rechazado",
  PAGO_VALIDADO: "Pago validado",
  CREDENCIALES_ENVIADAS: "Accesos enviados",
  CANCELADO: "Cancelado",
};

export function AdminRegistroRecargasDetalle() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const admin = getAdminUser();
  const permitido = puedeVerRecargas(admin?.rol);

  const { data: r, isLoading, isError, error } = useQuery({
    queryKey: ["admin", "registros-recargas", Number(id)],
    queryFn: () => api.admin.registrosRecargas.get(Number(id)),
    enabled: !!id && permitido,
  });

  if (!permitido) {
    return (
      <div className="p-6">
        <div className="bg-navy-800 border border-white/10 rounded-xl p-10 text-center">
          <p className="text-white/50">Esta sección es solo para los roles PRO y Recargas.</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6">
        <p className="text-red-300 text-sm">{(error as Error).message}</p>
      </div>
    );
  }

  if (isLoading || !r) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="w-7 h-7 border-2 border-brand border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6">
      <button
        onClick={() => navigate("/admin/registros-recargas")}
        className="flex items-center gap-1.5 text-white/40 hover:text-white text-sm mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver a la cola
      </button>

      <div className="flex items-start justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h1 className="text-white font-black text-2xl">
            {r.nombreNegocio}{" "}
            <span className="text-white/30 font-normal text-lg font-mono">{r.publicCode}</span>
          </h1>
          <p className="text-white/40 text-sm mt-0.5">
            {r.giroEtiqueta} · {fmtDate(r.createdAt)}
          </p>
        </div>
        <span className={`text-sm font-medium px-3 py-1 rounded-full border ${ESTADO_REGISTRO_COLOR[r.estado]}`}>
          {ESTADO_SINGULAR[r.estado]}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <div className="lg:col-span-3 flex flex-col gap-4">
          <Card title="Datos del negocio">
            <Row label="Contacto" value={r.nombreCompleto} />
            <Row label="Correo" value={r.email} />
            <Row label="Teléfono" value={r.telefono} />
            <Row label="Negocio" value={r.nombreNegocio} />
            <Row label="Giro" value={r.giroEtiqueta} />
            {r.usuarioPlataforma && <Row label="Usuario entregado" value={r.usuarioPlataforma} />}
            {r.credencialesEnviadasAt && <Row label="Accesos enviados" value={fmtDate(r.credencialesEnviadasAt)} />}
            {r.observacion && <Row label="Observación" value={r.observacion} highlight />}
          </Card>

          <Card title="Historial">
            {r.historial.length === 0 ? (
              <p className="text-white/30 text-sm">Sin movimientos aún</p>
            ) : (
              <div className="flex flex-col gap-3">
                {r.historial.map((h) => (
                  <EntradaHistorial key={h.id} h={h} />
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="lg:col-span-2 flex flex-col gap-4">
          <Acciones r={r} />
        </div>
      </div>
    </div>
  );
}

function Acciones({ r }: { r: RegistroRecargasDetalle }) {
  const qc = useQueryClient();
  const [cancelando, setCancelando] = useState(false);
  const [motivo, setMotivo] = useState("");

  const cancelar = useMutation({
    mutationFn: () =>
      api.admin.registrosRecargas.transicion(r.id, {
        estadoNuevo: "CANCELADO",
        observacion: motivo.trim() || undefined,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "registros-recargas"] });
      setCancelando(false);
    },
  });

  if (r.estado === "CANCELADO") return null;

  if (r.estado === "CREDENCIALES_ENVIADAS") {
    return (
      <Card title="Acciones">
        <p className="text-white/60 text-sm bg-white/5 rounded-lg px-3 py-2.5">
          Registro completado. El negocio recibió su usuario <strong className="text-white">{r.usuarioPlataforma}</strong>{" "}
          por correo. Si pierde la contraseña, restablécela en la plataforma de recargas.
        </p>
      </Card>
    );
  }

  if (r.estado !== "RECIBIDO") {
    // Estados de pago (reservados para cuando el registro cobre).
    return (
      <Card title="Acciones">
        <p className="text-white/50 text-sm">Este registro está en un estado de pago que aún no se maneja desde el panel.</p>
      </Card>
    );
  }

  return (
    <Card title="Acciones">
      {masde24h(r.createdAt) && (
        <div className="flex items-start gap-2 bg-yellow-500/10 border border-yellow-500/20 rounded-lg px-3 py-2.5 mb-3">
          <AlertCircle className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
          <p className="text-yellow-300 text-xs leading-relaxed">Lleva más de 24 horas esperando sus accesos.</p>
        </div>
      )}

      {!cancelando ? (
        <>
          <EnviarCredenciales r={r} />
          <button
            onClick={() => setCancelando(true)}
            className="w-full mt-3 text-white/40 hover:text-red-300 text-xs transition-colors"
          >
            Cancelar registro (duplicado, datos falsos…)
          </button>
        </>
      ) : (
        <div className="flex flex-col gap-3">
          <p className="text-white/50 text-xs">El registro se cancela sin avisar al negocio. Esta acción no se puede deshacer.</p>
          <textarea
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            rows={2}
            maxLength={500}
            placeholder="Motivo (opcional, solo lo ve el equipo)"
            className="w-full bg-navy-900 border border-white/20 rounded-lg px-3 py-2.5 text-white text-sm resize-none focus:outline-none focus:border-brand"
          />
          {cancelar.error && (
            <p className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2">
              {cancelar.error.message}
            </p>
          )}
          <div className="flex gap-2">
            <button
              onClick={() => { setCancelando(false); setMotivo(""); }}
              disabled={cancelar.isPending}
              className="flex-1 border border-white/20 text-white/70 hover:text-white py-2 rounded-lg text-sm transition-colors"
            >
              Volver
            </button>
            <button
              onClick={() => cancelar.mutate()}
              disabled={cancelar.isPending}
              className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold py-2 rounded-lg text-sm transition-colors flex items-center justify-center gap-1.5"
            >
              {cancelar.isPending && <Loader className="w-3.5 h-3.5 animate-spin" />}
              Cancelar registro
            </button>
          </div>
        </div>
      )}
    </Card>
  );
}

function generarContrasena(): string {
  const alfabeto = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  const valores = new Uint32Array(10);
  crypto.getRandomValues(valores);
  return Array.from(valores, (v) => alfabeto[v % alfabeto.length]).join("");
}

function EnviarCredenciales({ r }: { r: RegistroRecargasDetalle }) {
  const qc = useQueryClient();
  const [usuario, setUsuario] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [mostrar, setMostrar] = useState(false);
  const [confirmando, setConfirmando] = useState(false);

  const enviar = useMutation({
    mutationFn: () => api.admin.registrosRecargas.enviarCredenciales(r.id, { usuario: usuario.trim(), contrasena }),
    onSuccess: () => {
      setContrasena("");
      qc.invalidateQueries({ queryKey: ["admin", "registros-recargas"] });
    },
    onSettled: () => setConfirmando(false),
  });

  const valido = usuario.trim().length >= 3 && contrasena.length >= 4;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-white/50 text-xs bg-white/5 rounded-lg px-3 py-2.5">
        Da de alta a <strong className="text-white/80">{r.nombreNegocio}</strong> en la plataforma de recargas y captura
        aquí el usuario y la contraseña genérica. Se envían a <strong className="text-white/80">{r.email}</strong>; la
        contraseña no se guarda en el sistema.
      </p>

      <div>
        <p className="text-white/40 text-xs mb-1.5">Usuario</p>
        <input
          value={usuario}
          onChange={(e) => setUsuario(e.target.value)}
          autoComplete="off"
          maxLength={80}
          className="w-full bg-navy-900 border border-white/20 rounded-lg px-3 py-2 text-white text-sm font-mono focus:outline-none focus:border-brand"
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <p className="text-white/40 text-xs">Contraseña genérica</p>
          <button
            type="button"
            onClick={() => { setContrasena(generarContrasena()); setMostrar(true); }}
            className="flex items-center gap-1 text-brand-light text-xs hover:underline"
          >
            <Wand2 className="w-3.5 h-3.5" />
            Generar
          </button>
        </div>
        <div className="relative">
          <input
            type={mostrar ? "text" : "password"}
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            autoComplete="new-password"
            maxLength={80}
            className="w-full bg-navy-900 border border-white/20 rounded-lg pl-3 pr-10 py-2 text-white text-sm font-mono focus:outline-none focus:border-brand"
          />
          <button
            type="button"
            onClick={() => setMostrar((m) => !m)}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-white/40 hover:text-white p-1"
            aria-label={mostrar ? "Ocultar contraseña" : "Mostrar contraseña"}
          >
            {mostrar ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        <p className="text-white/30 text-xs mt-1">Usa la misma que diste de alta en la plataforma.</p>
      </div>

      {enviar.error && (
        <p className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2">
          {enviar.error.message}
        </p>
      )}

      {!confirmando ? (
        <ActionButton label="Enviar credenciales" color="bg-teal-600 hover:bg-teal-700" loading={false}
          disabled={!valido} onClick={() => setConfirmando(true)} />
      ) : (
        <div className="flex flex-col gap-2 bg-teal-500/10 border border-teal-500/20 rounded-lg p-3">
          <p className="text-teal-200 text-xs">
            Se enviará el usuario <strong className="font-mono">{usuario.trim()}</strong> a {r.email}. ¿Confirmas?
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setConfirmando(false)}
              disabled={enviar.isPending}
              className="flex-1 border border-white/20 text-white/70 hover:text-white py-2 rounded-lg text-sm transition-colors"
            >
              Volver
            </button>
            <button
              onClick={() => enviar.mutate()}
              disabled={enviar.isPending}
              className="flex-1 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-bold py-2 rounded-lg text-sm transition-colors flex items-center justify-center gap-1.5"
            >
              {enviar.isPending ? <Loader className="w-3.5 h-3.5 animate-spin" /> : <KeyRound className="w-3.5 h-3.5" />}
              Sí, enviar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ActionButton({
  label, color, loading, disabled, onClick,
}: {
  label: string;
  color: string;
  loading: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      disabled={loading || disabled}
      className={`w-full font-bold py-2.5 rounded-lg text-sm text-white transition-colors disabled:opacity-50 flex items-center justify-center gap-2 ${color}`}
    >
      {loading && <Loader className="w-4 h-4 animate-spin" />}
      {label}
    </button>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-navy-800 border border-white/10 rounded-xl p-4">
      <p className="text-white/40 text-xs font-semibold uppercase tracking-wider mb-3">{title}</p>
      {children}
    </div>
  );
}

function Row({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex justify-between gap-3 py-1.5 border-b border-white/5 last:border-0">
      <span className="text-white/40 text-xs">{label}</span>
      <span className={`text-xs text-right ${highlight ? "text-yellow-300 font-medium" : "text-white/80"}`}>{value}</span>
    </div>
  );
}

function EntradaHistorial({ h }: { h: HistorialRegistroItem }) {
  return (
    <div className="flex gap-3">
      <div className="w-1.5 h-1.5 rounded-full bg-brand mt-1.5 shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-white/80 text-xs">
          <span className="font-medium">{ESTADO_SINGULAR[h.estadoAnterior]}</span>
          {" → "}
          <span className="font-medium">{ESTADO_SINGULAR[h.estadoNuevo]}</span>
        </p>
        {h.observacion && <p className="text-yellow-300/80 text-xs mt-0.5">"{h.observacion}"</p>}
        <p className="text-white/30 text-xs mt-0.5">
          {h.admin?.nombre ?? "Sistema"} · {fmtDate(h.createdAt)}
        </p>
      </div>
    </div>
  );
}
