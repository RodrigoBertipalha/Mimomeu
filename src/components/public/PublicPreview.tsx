import { useState } from 'react'
import { getInviteTheme } from '../../themes/inviteThemes'
import type { Gift, Wishlist } from '../../types/wishlist'
import {
  getGiftQuantity,
  getGiftReservedCount,
  isGiftFullyReserved,
} from '../../utils/gifts'
import {
  getListTypeConfig,
  normalizeWishlistKind,
} from '../../utils/listTypes'
import type { MyReservation } from '../../utils/myReservations'
import {
  normalizeWishlistOptions,
  usesWishlistCategories,
  usesWishlistPriceRanges,
} from '../../utils/wishlistOptions'
import Icon from '../ui/Icon'
import InviteDetails from './InviteDetails'
import InviteHero from './InviteHero'
import InviteItems from './InviteItems'

type PublicPreviewProps = {
  list: Wishlist
  myReservations?: MyReservation[]
  onReserve?: (gift: Gift) => void
  onCancelReservation?: (gift: Gift, reservation: MyReservation) => void
}

const NO_RESERVATIONS: MyReservation[] = []

type StatusFilter = 'all' | 'available' | 'reserved'
type SortMode = 'priority' | 'available' | 'price' | 'name'

const priorityOrder: Record<Gift['priority'], number> = {
  Alta: 3,
  Média: 2,
  Baixa: 1,
  '': 0,
}

function uniqueClean(values: string[]) {
  const seen = new Set<string>()

  return values
    .map((value) => value.trim())
    .filter(Boolean)
    .filter((value) => {
      const key = value.toLowerCase()
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
}

function rankByOption(value: string, options: string[]) {
  const index = options.findIndex(
    (option) => option.toLowerCase() === value.toLowerCase()
  )

  return index >= 0 ? index : Number.MAX_SAFE_INTEGER
}

function PublicPreview({
  list,
  myReservations = NO_RESERVATIONS,
  onReserve,
  onCancelReservation,
}: PublicPreviewProps) {
  const listKind = normalizeWishlistKind(list.listKind)
  const config = getListTypeConfig(listKind)
  const theme = getInviteTheme(list)
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [priceFilter, setPriceFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [sortMode, setSortMode] = useState<SortMode>(
    listKind === 'potluck' ? 'available' : 'priority'
  )
  const options = normalizeWishlistOptions(list.options, listKind)
  const showCategories = usesWishlistCategories(options)
  const showPriceRanges = usesWishlistPriceRanges(options)
  const effectiveSortMode =
    !showPriceRanges && sortMode === 'price' ? 'available' : sortMode
  const categoryOptions = uniqueClean([
    ...list.gifts.map((gift) => gift.category),
    ...options.categories,
  ])
  const priceRangeOptions = uniqueClean([
    ...options.priceRanges,
    ...list.gifts.map((gift) => gift.priceRange),
  ])
  const filteredGifts = [...list.gifts]
    .filter((gift) => {
      const isFull = isGiftFullyReserved(gift)
      const matchesCategory =
        !showCategories ||
        categoryFilter === 'all' ||
        gift.category === categoryFilter
      const matchesPrice =
        !showPriceRanges ||
        priceFilter === 'all' ||
        gift.priceRange === priceFilter
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'available' && !isFull) ||
        (statusFilter === 'reserved' && isFull)

      return matchesCategory && matchesPrice && matchesStatus
    })
    .sort((a, b) => {
      if (effectiveSortMode === 'available') {
        return (
          Number(isGiftFullyReserved(a)) - Number(isGiftFullyReserved(b)) ||
          priorityOrder[b.priority] - priorityOrder[a.priority] ||
          a.name.localeCompare(b.name, 'pt-BR')
        )
      }

      if (effectiveSortMode === 'price') {
        return (
          rankByOption(a.priceRange, priceRangeOptions) -
            rankByOption(b.priceRange, priceRangeOptions) ||
          priorityOrder[b.priority] - priorityOrder[a.priority] ||
          a.name.localeCompare(b.name, 'pt-BR')
        )
      }

      if (effectiveSortMode === 'name') {
        return a.name.localeCompare(b.name, 'pt-BR')
      }

      return (
        priorityOrder[b.priority] - priorityOrder[a.priority] ||
        Number(isGiftFullyReserved(a)) - Number(isGiftFullyReserved(b)) ||
        a.name.localeCompare(b.name, 'pt-BR')
      )
    })
  const hasActiveFilters =
    (showCategories && categoryFilter !== 'all') ||
    (showPriceRanges && priceFilter !== 'all') ||
    statusFilter !== 'all'
  const totalSpots = list.gifts.reduce(
    (sum, gift) => sum + getGiftQuantity(gift),
    0
  )
  const reservedSpots = list.gifts.reduce(
    (sum, gift) => sum + getGiftReservedCount(gift),
    0
  )
  const openCount = list.gifts.filter(
    (gift) => !isGiftFullyReserved(gift)
  ).length

  function clearFilters() {
    setCategoryFilter('all')
    setPriceFilter('all')
    setStatusFilter('all')
  }

  return (
    <div className="invite mx-auto w-full max-w-[860px] pb-10">
      <InviteHero list={list} theme={theme} />
      <InviteDetails list={list} />

      {theme.ornamentUrl ? (
        <img
          src={theme.ornamentUrl}
          alt=""
          loading="lazy"
          width={900}
          height={300}
          className="mx-auto -mb-4 mt-8 block h-auto w-[300px] max-w-[80%]"
        />
      ) : null}

      <section className="mt-9 grid gap-4 px-5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="invite-title text-[26px] leading-tight">
              {listKind === 'potluck' ? 'O que levar' : 'Lista de presentes'}
            </h2>
            {listKind === 'gift' && list.gifts.length ? (
              <p className="mt-0.5 text-[13px] text-[var(--color-muted)]">
                {list.gifts.length}{' '}
                {list.gifts.length === 1
                  ? config.itemSingular
                  : config.itemPlural}{' '}
                · {openCount} {openCount === 1 ? 'disponível' : 'disponíveis'}
              </p>
            ) : null}
          </div>
          {list.gifts.length > 1 ? (
            <button
              type="button"
              className="invite-button-outline shrink-0"
              aria-expanded={isFilterOpen}
              onClick={() => setIsFilterOpen((open) => !open)}
            >
              <Icon name="filter" className="h-4 w-4" />
              {hasActiveFilters ? 'Filtros ativos' : 'Filtrar'}
            </button>
          ) : null}
        </div>

        {listKind === 'potluck' && totalSpots ? (
          <div className="flex items-center gap-2.5">
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--invite-track)]">
              <div
                className="h-full rounded-full bg-[var(--invite-progress)]"
                style={{ width: `${(reservedSpots / totalSpots) * 100}%` }}
              />
            </div>
            <p className="text-[13px] font-extrabold">
              {reservedSpots} de {totalSpots} vagas
            </p>
          </div>
        ) : null}

        {isFilterOpen ? (
          <div className="invite-card p-4">
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))] gap-3">
              {showCategories ? (
                <label className="ui-label">
                  Categoria
                  <select
                    className="ui-field"
                    value={categoryFilter}
                    onChange={(event) => setCategoryFilter(event.target.value)}
                  >
                    <option value="all">Todas</option>
                    {categoryOptions.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </label>
              ) : null}

              {showPriceRanges ? (
                <label className="ui-label">
                  Faixa
                  <select
                    className="ui-field"
                    value={priceFilter}
                    onChange={(event) => setPriceFilter(event.target.value)}
                  >
                    <option value="all">Todas</option>
                    {priceRangeOptions.map((priceRange) => (
                      <option key={priceRange} value={priceRange}>
                        {priceRange}
                      </option>
                    ))}
                  </select>
                </label>
              ) : null}

              <label className="ui-label">
                Status
                <select
                  className="ui-field"
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(event.target.value as StatusFilter)
                  }
                >
                  <option value="all">Todos</option>
                  <option value="available">{config.availableLabel}</option>
                  <option value="reserved">{config.reservedLabel}</option>
                </select>
              </label>

              <label className="ui-label">
                Ordenar
                <select
                  className="ui-field"
                  value={effectiveSortMode}
                  onChange={(event) => setSortMode(event.target.value as SortMode)}
                >
                  {config.showPriority ? (
                    <option value="priority">Mais desejados</option>
                  ) : null}
                  <option value="available">
                    {listKind === 'potluck' ? 'Em aberto primeiro' : 'Disponíveis primeiro'}
                  </option>
                  {showPriceRanges ? (
                    <option value="price">Menor faixa de preço</option>
                  ) : null}
                  <option value="name">Nome A-Z</option>
                </select>
              </label>

              <div className="flex items-end">
                <button
                  type="button"
                  className="invite-button-outline w-full"
                  onClick={clearFilters}
                  disabled={!hasActiveFilters}
                >
                  Limpar filtros
                </button>
              </div>
            </div>
            <p
              className="mt-3 text-sm font-semibold text-[var(--color-muted)]"
              aria-live="polite"
            >
              {filteredGifts.length} de {list.gifts.length} {config.itemPlural}{' '}
              exibidos
            </p>
          </div>
        ) : null}

        {filteredGifts.length ? (
          <InviteItems
            list={list}
            gifts={filteredGifts}
            myReservations={myReservations}
            onReserve={onReserve}
            onCancelReservation={onCancelReservation}
          />
        ) : (
          <div className="invite-card p-8 text-center">
            <p className="text-sm font-bold">
              {list.gifts.length
                ? `Nenhum ${config.itemSingular} encontrado`
                : `Nenhum ${config.itemSingular} cadastrado`}
            </p>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              {list.gifts.length
                ? 'Ajuste os filtros para ver outras opções da lista.'
                : `Quando a lista tiver ${config.itemPlural}, eles aparecem aqui.`}
            </p>
          </div>
        )}
      </section>
    </div>
  )
}

export default PublicPreview
