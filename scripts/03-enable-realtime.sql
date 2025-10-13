-- Script para habilitar Supabase Realtime en las tablas necesarias
-- Este script crea políticas RLS que permiten suscripciones en tiempo real

-- ============================================================================
-- TABLA: orders
-- Permitir a todos suscribirse a cambios en la tabla "orders"
-- ============================================================================

create policy "Allow realtime for all"
on orders
for select
using (true);

-- ============================================================================
-- TABLA: menu_items
-- Permitir a todos suscribirse a cambios en el menú
-- ============================================================================

create policy "Allow realtime for menu_items"
on menu_items
for select
using (true);

-- ============================================================================
-- TABLA: tables
-- Permitir a todos suscribirse a cambios en las mesas
-- ============================================================================

create policy "Allow realtime for tables"
on tables
for select
using (true);

-- ============================================================================
-- TABLA: announcements
-- Permitir a todos suscribirse a cambios en los anuncios
-- ============================================================================

create policy "Allow realtime for announcements"
on announcements
for select
using (true);

-- ============================================================================
-- NOTAS IMPORTANTES
-- ============================================================================

-- 1. Estas políticas permiten que cualquier cliente se suscriba a cambios
--    en tiempo real en estas tablas.

-- 2. Las políticas RLS (Row Level Security) deben estar habilitadas en las
--    tablas para que Realtime funcione correctamente.

-- 3. Después de ejecutar este script, verifica en el dashboard de Supabase
--    que Realtime esté habilitado para estas tablas:
--    Settings → Database → Replication → Enable Realtime

-- 4. Si ya existen políticas con el mismo nombre, este script fallará.
--    En ese caso, elimina las políticas existentes primero:
--    DROP POLICY IF EXISTS "Allow realtime for all" ON orders;

-- 5. Para verificar que las políticas se crearon correctamente:
--    SELECT * FROM pg_policies WHERE tablename IN ('orders', 'menu_items', 'tables', 'announcements');
