-- PartCatalog PWA: схема БД + демо-данные одним файлом.
-- Supabase dashboard -> SQL Editor -> New query -> вставить целиком -> Run.
-- Повторный запуск безопасен (if not exists / on conflict / create or replace).

-- ============ Таблицы ============

create table if not exists public.products (
  id uuid primary key,
  name text not null,
  description text not null default '',
  image text,
  characteristics jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.offers (
  id uuid primary key,
  product_id uuid not null references public.products(id) on delete cascade,
  supplier_name text not null,
  contact text not null default '',
  price numeric not null default 0,
  condition text not null check (condition in ('new', 'used')),
  availability text not null check (availability in ('in_stock', 'on_order')),
  original_name text not null default '',
  original_description text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists offers_product_id_idx on public.offers (product_id);

-- ============ RLS ============
-- Демонстрационный режим: публичное чтение и запись через anon-ключ.
-- Для боевого проекта политики стоит ужесточить.

alter table public.products enable row level security;
alter table public.offers enable row level security;

drop policy if exists products_select_public on public.products;
create policy products_select_public on public.products
  for select using (true);

drop policy if exists products_insert_public on public.products;
create policy products_insert_public on public.products
  for insert with check (true);

drop policy if exists offers_select_public on public.offers;
create policy offers_select_public on public.offers
  for select using (true);

drop policy if exists offers_insert_public on public.offers;
create policy offers_insert_public on public.offers
  for insert with check (true);

grant select, insert on public.products, public.offers to anon, authenticated;

-- ============ RPC: атомарное создание детали с первым предложением ============
-- Вызывается из src/services/catalog-db.ts с jsonb-аргументами
-- p_product / p_offer (ключи в camelCase, как в TypeScript-типах).

create or replace function public.create_product_with_offer(
  p_product jsonb,
  p_offer jsonb
) returns void
language plpgsql
as $$
begin
  insert into public.products (id, name, description, image, characteristics)
  values (
    (p_product->>'id')::uuid,
    p_product->>'name',
    coalesce(p_product->>'description', ''),
    p_product->>'image',
    coalesce(p_product->'characteristics', '{}'::jsonb)
  );

  insert into public.offers (
    id, product_id, supplier_name, contact, price,
    condition, availability, original_name, original_description
  ) values (
    (p_offer->>'id')::uuid,
    (p_offer->>'productId')::uuid,
    p_offer->>'supplierName',
    coalesce(p_offer->>'contact', ''),
    coalesce((p_offer->>'price')::numeric, 0),
    coalesce(p_offer->>'condition', 'new'),
    coalesce(p_offer->>'availability', 'on_order'),
    coalesce(p_offer->>'originalName', ''),
    coalesce(p_offer->>'originalDescription', '')
  );
end;
$$;

grant execute on function public.create_product_with_offer(jsonb, jsonb)
  to anon, authenticated;

-- ============ Демо-данные ============

insert into public.products (id, name, description, characteristics) values
  ('00000000-0000-4000-8000-000000000001',
   'Тормозной диск передний вентилируемый',
   'Вентилируемый тормозной диск переднего моста, Ø280 мм.',
   '{"Материал": "чугун", "Диаметр": "280 мм", "Вентиляция": "да"}'),
  ('00000000-0000-4000-8000-000000000002',
   'Фильтр масляный металлический',
   'Многоразовый металлический масляный фильтр с резьбой M20x1.5.',
   '{"Тип": "металлический", "Резьба": "M20x1.5"}'),
  ('00000000-0000-4000-8000-000000000003',
   'Амортизатор передний газовый',
   'Газовый амортизатор переднего моста, левая сторона.',
   '{"Сторона": "передняя", "Тип": "газовый"}'),
  ('00000000-0000-4000-8000-000000000004',
   'Свеча зажигания иридиевая',
   'Иридиевая свеча зажигания, класс heat range 7.',
   '{"Электрод": "iridium", "Класс": "7", "Зазор": "0.8 мм"}')
on conflict (id) do nothing;

insert into public.offers (
  id, product_id, supplier_name, contact, price,
  condition, availability, original_name, original_description
) values
  ('00000000-0000-4000-8000-000000000101',
   '00000000-0000-4000-8000-000000000001',
   'АвтоДиск', '+7 (900) 111-22-33', 2450,
   'new', 'in_stock',
   'Тормозной диск передний вентилируемый',
   'Тормозной диск передний вентилируемый Ø280 мм, артикул AD-280V.'),
  ('00000000-0000-4000-8000-000000000102',
   '00000000-0000-4000-8000-000000000001',
   'ЗапчастиЮг', '+7 (900) 444-55-66', 2190,
   'used', 'on_order',
   'Тормозной диск передний вентилируемый б/у',
   'Тормозной диск передний вентилируемый б/у, остаточная толщина 4.2 мм.'),
  ('00000000-0000-4000-8000-000000000103',
   '00000000-0000-4000-8000-000000000002',
   'АвтоДиск', '+7 (900) 111-22-33', 640,
   'new', 'in_stock',
   'Фильтр масляный металлический',
   'Фильтр масляный металлический M20x1.5, многоразовый.'),
  ('00000000-0000-4000-8000-000000000104',
   '00000000-0000-4000-8000-000000000002',
   'Моторик', 'motorik@example.com', 715,
   'new', 'on_order',
   'Фильтр металлический многоразовый',
   'Фильтр масляный металлический с резьбой M20x1.5.'),
  ('00000000-0000-4000-8000-000000000105',
   '00000000-0000-4000-8000-000000000003',
   'ПодвескаПро', '+7 (900) 777-88-99', 5300,
   'new', 'in_stock',
   'Амортизатор передний газовый левый',
   'Амортизатор передний газовый, левый, в сборе.'),
  ('00000000-0000-4000-8000-000000000106',
   '00000000-0000-4000-8000-000000000004',
   'Моторик', 'motorik@example.com', 450,
   'new', 'in_stock',
   'Свеча зажигания иридиевая',
   'Свеча зажигания иридиевая, зазор 0.8 мм.'),
  ('00000000-0000-4000-8000-000000000107',
   '00000000-0000-4000-8000-000000000004',
   'АвтоДиск', '+7 (900) 111-22-33', 520,
   'new', 'on_order',
   'Свеча зажигания iridium',
   'Свеча зажигания иридиевая, аналог OEM 90919-01253.')
on conflict (id) do nothing;