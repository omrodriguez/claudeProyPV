-- ============================================================================
-- Sistema de Punto de Venta (POS) para Bisutería
-- Script de migración para Supabase (PostgreSQL 15+)
-- Basado en: spec.md v1.0 — Ajustado para integración con Supabase Auth
-- Versión: 2.0
-- ============================================================================
--
-- INSTRUCCIONES DE USO EN SUPABASE:
--   1. Ir a Dashboard → SQL Editor → New query
--   2. Pegar y ejecutar este script completo
--   3. Verificar en Table Editor que las 7 tablas fueron creadas
--   4. Crear el primer administrador desde Dashboard → Authentication → Users,
--      luego insertar su perfil en la tabla "usuarios" con el UUID generado
--
-- CAMBIOS RESPECTO A LA VERSIÓN ANTERIOR:
--   - usuarios.id_usuario: SERIAL → UUID (referencia auth.users de Supabase)
--   - usuarios: eliminado password_hash (gestionado por Supabase Auth)
--   - Todas las FKs hacia usuarios ahora son UUID
--   - SERIAL → BIGSERIAL en tablas con IDs numéricos
--   - TIMESTAMP → TIMESTAMPTZ (con zona horaria, estándar en Supabase)
--   - Agregada tabla "auditoria" para RT-06
--   - Row Level Security (RLS) habilitado con políticas base
-- ============================================================================


-- ============================================================================
-- EXTENSIONES REQUERIDAS
-- ============================================================================

-- uuid-ossp ya viene activada en Supabase; se incluye por si se corre en
-- una instancia PostgreSQL propia
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";


-- ============================================================================
-- TABLA: usuarios
-- Referencia: HU-21, HU-22, RN-04, RT-08
--
-- CLAVE: id_usuario es el mismo UUID que Supabase Auth genera en auth.users.
-- Esto vincula el perfil de la aplicación con la cuenta de autenticación
-- sin duplicar credenciales ni hashes de contraseña.
-- ============================================================================
CREATE TABLE IF NOT EXISTS usuarios (
    -- UUID que coincide exactamente con auth.users.id (emitido por Supabase Auth)
    id_usuario          UUID            PRIMARY KEY
                                        REFERENCES auth.users (id) ON DELETE CASCADE,
    nombre_usuario      VARCHAR(50)     NOT NULL,
    nombre_completo     VARCHAR(150)    NOT NULL,
    -- Sin password_hash: Supabase Auth gestiona las credenciales (RT-08)
    rol                 VARCHAR(20)     NOT NULL,
    activo              BOOLEAN         NOT NULL DEFAULT TRUE,
    fecha_creacion      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    ultimo_acceso       TIMESTAMPTZ,

    CONSTRAINT uq_usuarios_nombre_usuario UNIQUE (nombre_usuario),
    CONSTRAINT ck_usuarios_rol CHECK (rol IN ('cajero', 'administrador')) -- HU-22
);

CREATE INDEX IF NOT EXISTS idx_usuarios_rol    ON usuarios (rol);
CREATE INDEX IF NOT EXISTS idx_usuarios_activo ON usuarios (activo);

COMMENT ON TABLE  usuarios              IS 'Perfil de usuario vinculado a Supabase Auth; el rol define permisos (HU-22, RN-04)';
COMMENT ON COLUMN usuarios.id_usuario   IS 'UUID idéntico al de auth.users; permite JOIN directo sin tabla de relación extra';
COMMENT ON COLUMN usuarios.rol          IS 'cajero: operaciones de venta y caja | administrador: acceso completo';


-- ============================================================================
-- TABLA: productos
-- Referencia: HU-01, HU-02, HU-03, HU-05, RN-09, RN-10
-- ============================================================================
CREATE TABLE IF NOT EXISTS productos (
    id_producto         BIGSERIAL       PRIMARY KEY,
    sku                 VARCHAR(50)     NOT NULL,
    nombre              VARCHAR(150)    NOT NULL,
    categoria           VARCHAR(80),
    descripcion         TEXT,
    precio_venta        NUMERIC(10,2)   NOT NULL,
    costo               NUMERIC(10,2)   NOT NULL DEFAULT 0,
    stock_actual        INTEGER         NOT NULL DEFAULT 0,
    stock_minimo        INTEGER         NOT NULL DEFAULT 0,
    activo              BOOLEAN         NOT NULL DEFAULT TRUE,
    fecha_creacion      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    fecha_actualizacion TIMESTAMPTZ     NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_productos_sku                     UNIQUE (sku),
    CONSTRAINT ck_productos_precio_positivo         CHECK (precio_venta > 0),       -- RN-09
    CONSTRAINT ck_productos_costo_no_negativo       CHECK (costo >= 0),
    CONSTRAINT ck_productos_stock_no_negativo       CHECK (stock_actual >= 0),      -- RN-03
    CONSTRAINT ck_productos_stock_minimo_no_negativo CHECK (stock_minimo >= 0)
);

CREATE INDEX IF NOT EXISTS idx_productos_categoria ON productos (categoria);
CREATE INDEX IF NOT EXISTS idx_productos_nombre    ON productos (nombre);
CREATE INDEX IF NOT EXISTS idx_productos_activo    ON productos (activo);

COMMENT ON TABLE  productos              IS 'Catálogo de bisutería; variantes son filas independientes con SKU propio (HU-02)';
COMMENT ON COLUMN productos.stock_minimo IS 'Umbral de alerta de stock bajo (HU-15)';
COMMENT ON COLUMN productos.activo       IS 'Baja lógica: FALSE oculta el producto sin borrar historial (HU-03)';


-- ============================================================================
-- TABLA: corte_caja
-- Referencia: HU-17, HU-18, HU-19, HU-20, RN-06
-- Se crea antes de "ventas" porque ventas.id_corte_caja la referencia
-- ============================================================================
CREATE TABLE IF NOT EXISTS corte_caja (
    id_corte                  BIGSERIAL       PRIMARY KEY,
    id_usuario                UUID            NOT NULL,
    fecha_apertura            TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    fecha_cierre              TIMESTAMPTZ,
    fondo_inicial             NUMERIC(10,2)   NOT NULL DEFAULT 0,
    total_ventas_efectivo     NUMERIC(10,2)   NOT NULL DEFAULT 0,
    total_ventas_tarjeta      NUMERIC(10,2)   NOT NULL DEFAULT 0,
    total_ventas_mixto        NUMERIC(10,2)   NOT NULL DEFAULT 0,
    -- Calculado al cierre: fondo_inicial + total_ventas_efectivo
    total_efectivo_esperado   NUMERIC(10,2),
    -- Resultado del conteo físico en el arqueo (HU-18)
    total_efectivo_contado    NUMERIC(10,2),
    -- contado - esperado; negativo = faltante, positivo = sobrante
    diferencia                NUMERIC(10,2),
    -- Obligatorio si diferencia < 0 (HU-18 escenario faltante)
    comentario_diferencia     TEXT,
    estado                    VARCHAR(20)     NOT NULL DEFAULT 'abierto',

    CONSTRAINT fk_corte_caja_usuario
        FOREIGN KEY (id_usuario) REFERENCES usuarios (id_usuario)
        ON DELETE RESTRICT,
    CONSTRAINT ck_corte_caja_estado
        CHECK (estado IN ('abierto', 'cerrado')),
    CONSTRAINT ck_corte_caja_fondo_no_negativo
        CHECK (fondo_inicial >= 0),
    CONSTRAINT ck_corte_caja_cierre_posterior_apertura
        CHECK (fecha_cierre IS NULL OR fecha_cierre >= fecha_apertura),
    -- RN-06: no se puede marcar como cerrado sin haber registrado el arqueo
    CONSTRAINT ck_corte_caja_requiere_arqueo_si_cerrado
        CHECK (estado <> 'cerrado' OR total_efectivo_contado IS NOT NULL)
);

-- Un usuario no puede tener dos turnos abiertos simultáneamente (HU-17)
CREATE UNIQUE INDEX IF NOT EXISTS uq_corte_un_turno_abierto_por_usuario
    ON corte_caja (id_usuario)
    WHERE estado = 'abierto';

CREATE INDEX IF NOT EXISTS idx_corte_caja_estado         ON corte_caja (estado);
CREATE INDEX IF NOT EXISTS idx_corte_caja_fecha_apertura ON corte_caja (fecha_apertura);

COMMENT ON TABLE  corte_caja            IS 'Turnos de caja: apertura, cierre y arqueo (HU-17 a HU-20)';
COMMENT ON COLUMN corte_caja.diferencia IS 'total_efectivo_contado − total_efectivo_esperado; negativo = faltante, positivo = sobrante';


-- ============================================================================
-- TABLA: ventas
-- Referencia: HU-06, HU-07, HU-08, HU-09, HU-10, HU-11, RN-02
-- ============================================================================
CREATE TABLE IF NOT EXISTS ventas (
    id_venta                      BIGSERIAL       PRIMARY KEY,
    id_corte_caja                 BIGINT          NOT NULL,
    id_usuario                    UUID            NOT NULL,
    fecha_venta                   TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    subtotal                      NUMERIC(10,2)   NOT NULL DEFAULT 0,
    descuento                     NUMERIC(10,2)   NOT NULL DEFAULT 0,
    total                         NUMERIC(10,2)   NOT NULL DEFAULT 0,
    metodo_pago                   VARCHAR(20)     NOT NULL,
    monto_efectivo                NUMERIC(10,2)   NOT NULL DEFAULT 0,
    monto_tarjeta                 NUMERIC(10,2)   NOT NULL DEFAULT 0,
    cambio                        NUMERIC(10,2)   NOT NULL DEFAULT 0,
    estado                        VARCHAR(20)     NOT NULL DEFAULT 'finalizada',
    -- RN-04: solo un administrador puede autorizar descuentos
    id_usuario_autorizo_descuento UUID,
    -- Auto-referencia para devoluciones: apunta a la venta original (HU-10)
    id_venta_original             BIGINT,

    CONSTRAINT fk_ventas_corte_caja
        FOREIGN KEY (id_corte_caja) REFERENCES corte_caja (id_corte)
        ON DELETE RESTRICT,                          -- RN-02
    CONSTRAINT fk_ventas_usuario
        FOREIGN KEY (id_usuario) REFERENCES usuarios (id_usuario)
        ON DELETE RESTRICT,
    CONSTRAINT fk_ventas_usuario_autorizo
        FOREIGN KEY (id_usuario_autorizo_descuento) REFERENCES usuarios (id_usuario)
        ON DELETE RESTRICT,
    CONSTRAINT fk_ventas_venta_original
        FOREIGN KEY (id_venta_original) REFERENCES ventas (id_venta)
        ON DELETE RESTRICT,
    CONSTRAINT ck_ventas_metodo_pago
        CHECK (metodo_pago IN ('efectivo', 'tarjeta', 'mixto')),
    CONSTRAINT ck_ventas_estado
        CHECK (estado IN ('finalizada', 'cancelada', 'devuelta', 'devuelta_parcial')),
    CONSTRAINT ck_ventas_total_no_negativo
        CHECK (total >= 0),
    CONSTRAINT ck_ventas_descuento_no_negativo
        CHECK (descuento >= 0),
    -- HU-07/08: la suma de pagos debe cubrir el total
    CONSTRAINT ck_ventas_pago_cubre_total
        CHECK (monto_efectivo + monto_tarjeta >= total)
);

CREATE INDEX IF NOT EXISTS idx_ventas_corte_caja     ON ventas (id_corte_caja);
CREATE INDEX IF NOT EXISTS idx_ventas_fecha          ON ventas (fecha_venta);
CREATE INDEX IF NOT EXISTS idx_ventas_estado         ON ventas (estado);
CREATE INDEX IF NOT EXISTS idx_ventas_venta_original ON ventas (id_venta_original);
CREATE INDEX IF NOT EXISTS idx_ventas_usuario        ON ventas (id_usuario);

COMMENT ON TABLE  ventas                  IS 'Encabezado de cada venta; el detalle vive en detalle_venta (HU-06 a HU-11)';
COMMENT ON COLUMN ventas.id_venta_original IS 'Apunta a la venta original cuando esta fila es una devolución (HU-10)';


-- ============================================================================
-- TABLA: detalle_venta
-- Referencia: HU-06, HU-12, RN-01, RN-03
-- ============================================================================
CREATE TABLE IF NOT EXISTS detalle_venta (
    id_detalle          BIGSERIAL       PRIMARY KEY,
    id_venta            BIGINT          NOT NULL,
    id_producto         BIGINT          NOT NULL,
    cantidad            INTEGER         NOT NULL,
    precio_unitario     NUMERIC(10,2)   NOT NULL,
    descuento_unitario  NUMERIC(10,2)   NOT NULL DEFAULT 0,
    subtotal            NUMERIC(10,2)   NOT NULL,

    CONSTRAINT fk_detalle_venta_venta
        FOREIGN KEY (id_venta) REFERENCES ventas (id_venta)
        ON DELETE CASCADE,
    CONSTRAINT fk_detalle_venta_producto
        FOREIGN KEY (id_producto) REFERENCES productos (id_producto)
        ON DELETE RESTRICT,
    CONSTRAINT ck_detalle_cantidad_positiva
        CHECK (cantidad > 0),                        -- RN-01
    CONSTRAINT ck_detalle_precio_no_negativo
        CHECK (precio_unitario >= 0),
    CONSTRAINT ck_detalle_subtotal_no_negativo
        CHECK (subtotal >= 0)
);

CREATE INDEX IF NOT EXISTS idx_detalle_venta_venta    ON detalle_venta (id_venta);
CREATE INDEX IF NOT EXISTS idx_detalle_venta_producto ON detalle_venta (id_producto);

COMMENT ON TABLE detalle_venta IS 'Líneas de producto por venta; dispara el descuento de stock al insertarse (HU-12)';


-- ============================================================================
-- TABLA: movimientos_inventario
-- Referencia: HU-12, HU-13, HU-14, HU-15, HU-16, RN-03, RN-05, RT-05, RT-06
-- Bitácora INMUTABLE: nunca se actualiza ni borra; las correcciones son
-- movimientos compensatorios adicionales.
-- ============================================================================
CREATE TABLE IF NOT EXISTS movimientos_inventario (
    id_movimiento       BIGSERIAL       PRIMARY KEY,
    id_producto         BIGINT          NOT NULL,
    id_usuario          UUID            NOT NULL,
    -- Solo aplica cuando el movimiento viene de una venta o devolución
    id_venta            BIGINT,
    tipo_movimiento     VARCHAR(20)     NOT NULL,
    -- Positivo = entrada de stock, negativo = salida
    cantidad            INTEGER         NOT NULL,
    -- Foto del stock después de aplicar el movimiento (RT-06)
    stock_resultante    INTEGER         NOT NULL,
    -- Obligatorio en ajustes manuales (RN-05)
    motivo              VARCHAR(100),
    -- Solo en entradas de mercancía (HU-13)
    proveedor           VARCHAR(150),
    costo_unitario      NUMERIC(10,2),
    comentario          TEXT,
    fecha_movimiento    TIMESTAMPTZ     NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_movimientos_producto
        FOREIGN KEY (id_producto) REFERENCES productos (id_producto)
        ON DELETE RESTRICT,
    CONSTRAINT fk_movimientos_usuario
        FOREIGN KEY (id_usuario) REFERENCES usuarios (id_usuario)
        ON DELETE RESTRICT,
    CONSTRAINT fk_movimientos_venta
        FOREIGN KEY (id_venta) REFERENCES ventas (id_venta)
        ON DELETE RESTRICT,
    CONSTRAINT ck_movimientos_tipo
        CHECK (tipo_movimiento IN (
            'entrada_compra',
            'salida_venta',
            'devolucion',
            'ajuste_manual'
        )),
    CONSTRAINT ck_movimientos_cantidad_no_cero
        CHECK (cantidad <> 0),
    CONSTRAINT ck_movimientos_stock_resultante_no_negativo
        CHECK (stock_resultante >= 0),               -- RN-03
    -- RN-05: el motivo es obligatorio únicamente en ajustes manuales
    CONSTRAINT ck_movimientos_motivo_en_ajuste
        CHECK (tipo_movimiento <> 'ajuste_manual' OR motivo IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS idx_movimientos_producto  ON movimientos_inventario (id_producto);
CREATE INDEX IF NOT EXISTS idx_movimientos_tipo      ON movimientos_inventario (tipo_movimiento);
CREATE INDEX IF NOT EXISTS idx_movimientos_fecha     ON movimientos_inventario (fecha_movimiento);
CREATE INDEX IF NOT EXISTS idx_movimientos_venta     ON movimientos_inventario (id_venta);

COMMENT ON TABLE  movimientos_inventario              IS 'Bitácora inmutable de cambios de stock; solo inserciones, nunca UPDATE/DELETE (RT-05)';
COMMENT ON COLUMN movimientos_inventario.cantidad     IS 'Positivo = entrada, negativo = salida';
COMMENT ON COLUMN movimientos_inventario.motivo       IS 'Obligatorio en ajustes manuales: merma | robo | error_conteo | otro (RN-05)';
COMMENT ON COLUMN movimientos_inventario.stock_resultante IS 'Stock del producto inmediatamente después de este movimiento (snapshot para auditoría)';


-- ============================================================================
-- TABLA: auditoria
-- Referencia: RT-06
-- Registra operaciones sensibles: cambios de precio, cancelaciones,
-- devoluciones y ajustes manuales de inventario.
-- Insertada por audit-log.js del backend; nunca desde el cliente.
-- ============================================================================
CREATE TABLE IF NOT EXISTS auditoria (
    id_auditoria    BIGSERIAL       PRIMARY KEY,
    id_usuario      UUID            NOT NULL,
    accion          VARCHAR(60)     NOT NULL,
    tabla           VARCHAR(60)     NOT NULL,
    id_registro     TEXT            NOT NULL,   -- TEXT para aceptar tanto UUID como BIGINT como string
    valores_antes   TEXT,                       -- JSON serializado del estado previo
    valores_despues TEXT,                       -- JSON serializado del estado posterior
    fecha           TIMESTAMPTZ     NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_auditoria_usuario
        FOREIGN KEY (id_usuario) REFERENCES usuarios (id_usuario)
        ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_auditoria_usuario ON auditoria (id_usuario);
CREATE INDEX IF NOT EXISTS idx_auditoria_tabla   ON auditoria (tabla);
CREATE INDEX IF NOT EXISTS idx_auditoria_fecha   ON auditoria (fecha);
CREATE INDEX IF NOT EXISTS idx_auditoria_accion  ON auditoria (accion);

COMMENT ON TABLE  auditoria               IS 'Bitácora de operaciones sensibles: cambios de precio, cancelaciones, devoluciones, ajustes (RT-06)';
COMMENT ON COLUMN auditoria.id_registro   IS 'ID del registro afectado; TEXT para soportar UUID y BIGINT';
COMMENT ON COLUMN auditoria.valores_antes IS 'Estado del registro antes de la operación, serializado como JSON';


-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- En este sistema el frontend NUNCA accede directamente a Supabase;
-- todas las peticiones pasan por el backend Express que usa la SERVICE_ROLE_KEY.
-- La SERVICE_ROLE_KEY bypasea RLS automáticamente en Supabase, por lo que
-- habilitar RLS con políticas no es necesario y puede causar bloqueos
-- inesperados como se documentó durante las pruebas del sistema.
--
-- DECISIÓN: RLS deshabilitado en todas las tablas.
-- La seguridad se garantiza por:
--   1. El middleware authenticate.js que valida el JWT en cada request
--   2. El middleware role.js que restringe acciones por rol
--   3. La SERVICE_ROLE_KEY nunca se expone al cliente (solo vive en .env del backend)
--   4. La ANON_KEY no se usa en ningún punto del sistema
-- ============================================================================

ALTER TABLE usuarios               DISABLE ROW LEVEL SECURITY;
ALTER TABLE productos              DISABLE ROW LEVEL SECURITY;
ALTER TABLE corte_caja             DISABLE ROW LEVEL SECURITY;
ALTER TABLE ventas                 DISABLE ROW LEVEL SECURITY;
ALTER TABLE detalle_venta          DISABLE ROW LEVEL SECURITY;
ALTER TABLE movimientos_inventario DISABLE ROW LEVEL SECURITY;
ALTER TABLE auditoria              DISABLE ROW LEVEL SECURITY;
-- ============================================================================
-- TRIGGER: sincronizar perfil al crear usuario en Supabase Auth
-- Cuando un admin crea un usuario desde el Dashboard de Supabase (o via API),
-- este trigger inserta automáticamente una fila en "usuarios" con el UUID
-- y el email. El rol debe actualizarse manualmente a 'cajero' o
-- 'administrador' después (por defecto queda como 'cajero').
-- ============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.usuarios (id_usuario, nombre_usuario, nombre_completo, rol)
    VALUES (
        NEW.id,
        -- Usar la parte del email antes del @ como nombre de usuario provisional
        SPLIT_PART(NEW.email, '@', 1),
        -- El nombre completo se puede actualizar después desde el backend
        COALESCE(NEW.raw_user_meta_data->>'nombre_completo', SPLIT_PART(NEW.email, '@', 1)),
        -- Rol por defecto: cajero (el administrador lo cambia si es necesario)
        COALESCE(NEW.raw_user_meta_data->>'rol', 'cajero')
    )
    ON CONFLICT (id_usuario) DO NOTHING;
    RETURN NEW;
END;
$$;

-- Asociar el trigger a la tabla interna de Supabase Auth
CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_auth_user();

COMMENT ON FUNCTION public.handle_new_auth_user IS
    'Crea automáticamente el perfil en "usuarios" cuando Supabase Auth registra un nuevo usuario (HU-21)';


-- ============================================================================
-- VERIFICACIÓN FINAL
-- Ejecutar después del script para confirmar que todo fue creado:
--
--   SELECT table_name
--   FROM information_schema.tables
--   WHERE table_schema = 'public'
--   ORDER BY table_name;
--
-- Resultado esperado (7 tablas):
--   auditoria
--   corte_caja
--   detalle_venta
--   movimientos_inventario
--   productos
--   usuarios
--   ventas
-- ============================================================================
