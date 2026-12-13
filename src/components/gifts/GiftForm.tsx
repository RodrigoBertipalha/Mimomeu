import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type FormEvent,
} from 'react'
import { fetchLinkPreview, loadPreviewImage } from '../../services/linkPreview'
import { compressImage } from '../../utils/image'
import type {
  Gift,
  GiftFundingMode,
  GiftKind,
  GiftPriority,
  WishlistKind,
  WishlistOptions,
} from '../../types/wishlist'
import {
  formatMoney,
  getGiftQuantity,
  getGiftReservedCount,
  normalizeGiftFundingMode,
  normalizeGiftKind,
  normalizeGiftQuantity,
  normalizeMoneyAmount,
} from '../../utils/gifts'
import {
  getListTypeConfig,
  normalizeWishlistKind,
} from '../../utils/listTypes'
import {
  findPriceRange,
  includeCurrentOption,
  normalizeWishlistOptions,
  usesWishlistCategories,
  usesWishlistPriceRanges,
} from '../../utils/wishlistOptions'
import Icon from '../ui/Icon'

type GiftFormProps = {
  onSubmit: (gift: Gift) => Promise<boolean>
  initialValue?: Gift
  submitLabel?: string
  title?: string
  description?: string
  listKind?: WishlistKind
  options?: WishlistOptions
  previewGifts?: Gift[]
  listPreviewTitle?: string
  draftKey?: string
  allowDraftSave?: boolean
  uploadImage?: (image: Blob) => Promise<string>
  discardImage?: (url: string) => void
  onCancel?: () => void
}

type PreviewGift = Gift & { isDraft?: boolean }

const blankState = {
  giftKind: 'physical' as GiftKind,
  fundingMode: 'full' as GiftFundingMode,
  targetAmount: '',
  name: '',
  link: '',
  note: '',
  category: '',
  priceRange: '',
  imageUrl: '',
  hasDiscount: false,
  priority: '' as GiftPriority,
  quantity: '1',
}

type GiftFormState = typeof blankState

function createGiftId() {
  return `gift-${Date.now()}`
}

function normalizePriority(value: unknown): GiftPriority {
  return value === 'Baixa' || value === 'Média' || value === 'Alta' ? value : ''
}

function createState(value?: Gift): GiftFormState {
  return value
      ? {
        giftKind: normalizeGiftKind(value.giftKind),
        fundingMode: normalizeGiftFundingMode(value.fundingMode),
        targetAmount: value.targetAmount ? String(value.targetAmount) : '',
        name: value.name,
        link: value.link,
        note: value.note,
        category: value.category,
        priceRange: value.priceRange,
        imageUrl: value.imageUrl,
        hasDiscount: value.hasDiscount,
        priority: value.priority,
        quantity: String(value.quantity ?? 1),
      }
    : { ...blankState }
}

function loadDraft(draftKey?: string) {
  if (!draftKey) return null

  try {
    const raw = localStorage.getItem(draftKey)
    if (!raw) return null

    const parsed = JSON.parse(raw) as Partial<GiftFormState>

    return {
      ...blankState,
      name: parsed.name ?? '',
      giftKind: normalizeGiftKind(parsed.giftKind),
      fundingMode: normalizeGiftFundingMode(parsed.fundingMode),
      targetAmount:
        typeof parsed.targetAmount === 'string' ||
        typeof parsed.targetAmount === 'number'
          ? String(parsed.targetAmount)
          : '',
      link: parsed.link ?? '',
      note: parsed.note ?? '',
      category: parsed.category ?? '',
      priceRange: parsed.priceRange ?? '',
      imageUrl: parsed.imageUrl?.startsWith('data:') ? '' : parsed.imageUrl ?? '',
      hasDiscount: Boolean(parsed.hasDiscount),
      priority: normalizePriority(parsed.priority),
      quantity:
        typeof parsed.quantity === 'string' || typeof parsed.quantity === 'number'
          ? String(parsed.quantity)
          : '1',
    }
  } catch {
    return null
  }
}

function hasDraftContent(value: GiftFormState) {
  return Boolean(
    value.name.trim() ||
      value.giftKind !== 'physical' ||
      value.fundingMode !== 'full' ||
      value.targetAmount.trim() ||
      value.link.trim() ||
      value.note.trim() ||
      value.category.trim() ||
      value.priceRange ||
      value.imageUrl ||
      value.hasDiscount ||
      value.priority ||
      value.quantity !== '1'
  )
}

function isValidUrl(value: string) {
  if (!value.trim()) return true

  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

function createPreviewGift(
  formData: GiftFormState,
  initialValue?: Gift
): PreviewGift | null {
  if (!hasDraftContent(formData)) return null

  return {
    id: initialValue?.id ?? 'gift-draft-preview',
    giftKind: normalizeGiftKind(formData.giftKind),
    fundingMode: normalizeGiftFundingMode(formData.fundingMode),
    targetAmount: normalizeMoneyAmount(formData.targetAmount),
    contributedAmount: initialValue?.contributedAmount ?? 0,
    name: formData.name.trim() || 'Presente em rascunho',
    link: formData.link.trim(),
    note: formData.note.trim(),
    category: formData.category.trim(),
    priceRange: formData.priceRange,
    imageUrl: formData.imageUrl,
    hasDiscount: formData.hasDiscount,
    priority: formData.priority,
    quantity: normalizeGiftQuantity(formData.quantity),
    reserved: initialValue?.reserved ?? false,
    reservedBy: initialValue?.reservedBy ?? '',
    reservedContact: initialValue?.reservedContact ?? '',
    reservedCount: initialValue?.reservedCount ?? 0,
    reservations: initialValue?.reservations ?? [],
    createdAt: initialValue?.createdAt,
    updatedAt: initialValue?.updatedAt,
    reservedAt: initialValue?.reservedAt,
    isDraft: !initialValue,
  }
}

function createPreviewItems(
  previewGifts: Gift[],
  draftGift: PreviewGift | null,
  initialValue?: Gift
) {
  if (initialValue) {
    const hasInitialGift = previewGifts.some((gift) => gift.id === initialValue.id)

    if (!hasInitialGift && draftGift) return [draftGift, ...previewGifts]

    return previewGifts.map((gift) =>
      gift.id === initialValue.id && draftGift ? draftGift : gift
    )
  }

  return draftGift ? [draftGift, ...previewGifts] : previewGifts
}

function GiftPreviewList({
  gifts,
  title,
  listKind,
  showPriceRange,
}: {
  gifts: PreviewGift[]
  title: string
  listKind: WishlistKind
  showPriceRange: boolean
}) {
  const config = getListTypeConfig(listKind)
  const countLabel = `${gifts.length} ${gifts.length === 1 ? 'item' : 'itens'}`

  return (
    <aside className="rounded-lg border border-[var(--color-line)] bg-[var(--color-bg-soft)] p-4 lg:sticky lg:top-4">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--color-line)] pb-4">
        <h3 className="text-xl font-extrabold">{title}</h3>
        <span className="ui-badge shrink-0 bg-[var(--color-card)] text-[var(--color-muted)]">
          {countLabel}
        </span>
      </div>

      {gifts.length ? (
        <div className="mt-4 grid max-h-[430px] grid-cols-1 gap-3 overflow-y-auto pr-1">
          {gifts.slice(0, 7).map((gift) => (
            <article
              key={gift.isDraft ? 'draft-preview' : gift.id}
              className={
                gift.reserved
                  ? 'flex items-center gap-3 rounded-lg border border-[var(--color-line)] bg-[var(--color-card)] p-3 opacity-70'
                  : 'flex items-center gap-3 rounded-lg border border-[var(--color-line)] bg-[var(--color-card)] p-3'
              }
            >
              <div className="ui-photo h-16 w-16 shrink-0 rounded-md">
                {gift.imageUrl ? (
                  <img
                    src={gift.imageUrl}
                    alt=""
                    className={
                      gift.reserved
                        ? 'h-full w-full object-cover grayscale'
                        : 'h-full w-full object-cover'
                    }
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-[var(--color-primary-deep)]">
                    <Icon name="gift" className="h-7 w-7 opacity-80" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h4
                    className={
                      gift.reserved
                        ? 'truncate text-sm font-extrabold line-through decoration-[var(--color-muted)]'
                        : 'truncate text-sm font-extrabold'
                    }
                  >
                    {gift.name}
                  </h4>
                  {gift.priority === 'Alta' ? (
                    <Icon
                      name="star"
                      className="h-3.5 w-3.5 shrink-0 text-[var(--color-secondary-deep)]"
                    />
                  ) : null}
                </div>

                <p className="mt-1 flex items-center gap-1 truncate text-sm font-semibold text-[var(--color-muted)]">
                  {gift.reserved ? (
                    <>
                      <Icon name="lock" className="h-3.5 w-3.5 shrink-0" />
                      Reservado
                    </>
                  ) : (
                    gift.giftKind === 'financial'
                      ? `Meta ${formatMoney(gift.targetAmount)}`
                      : showPriceRange
                      ? gift.priceRange || 'Faixa a definir'
                      : `${getGiftReservedCount(gift)} de ${getGiftQuantity(
                          gift
                        )} combinados`
                  )}
                </p>

                {gift.isDraft ? (
                  <span className="mt-2 inline-flex rounded-md border border-[rgba(190,205,164,0.34)] bg-[rgba(190,205,164,0.13)] px-2 py-1 text-xs font-bold text-[var(--color-primary-deep)]">
                    Rascunho
                  </span>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-lg border border-dashed border-[var(--color-line)] bg-[var(--color-card)] p-5 text-center">
          <p className="text-sm font-bold text-[var(--color-text)]">
            Nenhum item na lista
          </p>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            O primeiro {config.itemSingular} aparece aqui enquanto você preenche.
          </p>
        </div>
      )}

      <p className="mt-4 border-t border-[var(--color-line)] pt-4 text-center text-sm leading-6 text-[var(--color-muted)]">
        Itens adicionados aparecem aqui em tempo real.
      </p>
    </aside>
  )
}

function GiftForm({
  onSubmit,
  initialValue,
  submitLabel,
  title,
  description,
  listKind = 'gift',
  options,
  previewGifts = [],
  listPreviewTitle = 'Prévia da sua lista',
  draftKey,
  allowDraftSave = false,
  uploadImage,
  discardImage,
  onCancel,
}: GiftFormProps) {
  const normalizedListKind = normalizeWishlistKind(listKind)
  const config = getListTypeConfig(normalizedListKind)
  const [formData, setFormData] = useState(() =>
    initialValue ? createState(initialValue) : loadDraft(draftKey) ?? createState()
  )
  const [linkError, setLinkError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [draftMessage, setDraftMessage] = useState('')
  const [formError, setFormError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [pendingImage, setPendingImage] = useState<Blob | null>(null)
  const [isProcessingImage, setIsProcessingImage] = useState(false)
  const [isReadingLink, setIsReadingLink] = useState(false)
  const [linkMessage, setLinkMessage] = useState('')
  const linkRequest = useRef<AbortController | null>(null)
  // O que veio do último link pode ser trocado pelo próximo; o que a pessoa digitou, não.
  const linkValues = useRef<{
    name?: string
    priceRange?: string
    targetAmount?: string
    image?: Blob
  }>({})
  useEffect(() => () => linkRequest.current?.abort(), [])
  const pendingImageUrl = useMemo(
    () => (pendingImage ? URL.createObjectURL(pendingImage) : ''),
    [pendingImage]
  )
  useEffect(() => {
    return () => {
      if (pendingImageUrl) URL.revokeObjectURL(pendingImageUrl)
    }
  }, [pendingImageUrl])
  const previewImageUrl = pendingImageUrl || formData.imageUrl
  const wishlistOptions = normalizeWishlistOptions(options, normalizedListKind)
  const showCategories = usesWishlistCategories(wishlistOptions)
  const priceRangesEnabled = usesWishlistPriceRanges(wishlistOptions)
  const canUseFinancialGift = normalizedListKind === 'gift'
  const currentGiftKind = canUseFinancialGift
    ? normalizeGiftKind(formData.giftKind)
    : 'physical'
  const isFinancialGift = currentGiftKind === 'financial'
  const currentFundingMode = normalizeGiftFundingMode(formData.fundingMode)
  const showPriceRange = priceRangesEnabled && !isFinancialGift
  const showDiscount = config.showDiscount && !isFinancialGift
  const showQuantity = config.showQuantity && !isFinancialGift
  const categoryOptions = includeCurrentOption(
    wishlistOptions.categories,
    formData.category
  )
  const priceRangeOptions = includeCurrentOption(
    wishlistOptions.priceRanges,
    formData.priceRange
  )
  const draftPreviewGift = createPreviewGift(
    { ...formData, imageUrl: previewImageUrl },
    initialValue
  )
  const previewItems = createPreviewItems(
    previewGifts,
    draftPreviewGift,
    initialValue
  )

  function handleChange(field: keyof GiftFormState, value: string | boolean) {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setFormError('')
    setDraftMessage('')
    if (field === 'link') {
      stopReadingLink()
      setLinkError('')
      setLinkMessage('')
    }
  }

  function stopReadingLink() {
    linkRequest.current?.abort()
    linkRequest.current = null
    setIsReadingLink(false)
  }

  async function handleReadLink(value: string) {
    const link = value.trim()
    if (!link || !isValidUrl(link)) {
      setLinkError('Cole o link completo, começando com http:// ou https://.')
      return
    }

    linkRequest.current?.abort()
    const request = new AbortController()
    linkRequest.current = request
    setIsReadingLink(true)
    setLinkError('')
    setLinkMessage('')

    try {
      const preview = await fetchLinkPreview(link, request.signal)
      const photo = config.showImage
        ? await loadPreviewImage(preview, request.signal)
        : null
      const image = photo ? await compressImage(photo).catch(() => null) : null
      if (request.signal.aborted) return

      const previous = linkValues.current
      const next = {
        name: preview.name,
        priceRange: findPriceRange(preview.price, wishlistOptions.priceRanges),
        targetAmount: preview.price ? String(preview.price) : '',
      }
      setFormData((current) => ({
        ...current,
        name:
          !current.name.trim() || current.name === previous.name
            ? next.name
            : current.name,
        priceRange:
          !current.priceRange || current.priceRange === previous.priceRange
            ? next.priceRange
            : current.priceRange,
        targetAmount:
          !current.targetAmount || current.targetAmount === previous.targetAmount
            ? next.targetAmount
            : current.targetAmount,
      }))
      const canReplaceImage = !formData.imageUrl
      setPendingImage((current) =>
        canReplaceImage && (!current || current === previous.image)
          ? image
          : current
      )
      linkValues.current = { ...next, image: image ?? undefined }

      setLinkMessage(
        !preview.name
          ? 'Essa loja não deixa ler os dados. Preencha o nome e cole ou envie uma foto.'
          : preview.isNameFromLink
            ? 'Essa loja não deixa ler os dados. Usamos o nome que está no link, que pode vir incompleto: confira e cole ou envie uma foto.'
            : image || !config.showImage
              ? 'Pronto! Confira os dados antes de salvar.'
              : 'Preenchemos o nome, mas a foto não veio. Copie a imagem e cole aqui (Ctrl+V), ou envie do aparelho.'
      )
    } catch {
      if (request.signal.aborted) return
      setLinkMessage('Não deu para ler o link agora. Você pode preencher à mão.')
    } finally {
      if (linkRequest.current === request) stopReadingLink()
    }
  }

  function fillFromText(text: string) {
    // Apps de loja costumam copiar um texto junto: "Olha o que encontrei! https://...".
    const link = /https?:\/\/\S+/i.exec(text)?.[0]
    if (!link) return false
    handleChange('link', link)
    void handleReadLink(link)
    return true
  }

  function handleLinkPaste(event: ClipboardEvent<HTMLInputElement>) {
    if (fillFromText(event.clipboardData.getData('text'))) event.preventDefault()
  }

  function handleLinkChange(value: string) {
    // Teclados de celular inserem o texto copiado de uma vez, sem avisar que foi colado.
    const wasInserted = value.length - formData.link.length > 10
    if (!wasInserted || !fillFromText(value)) handleChange('link', value)
  }

  function handleFormPaste(event: ClipboardEvent<HTMLFormElement>) {
    if (!config.showImage || isSaving || isProcessingImage) return
    // Planilhas e editores copiam texto junto com uma imagem dele; aí vale o texto.
    if (event.clipboardData.getData('text/plain')) return
    const image = [...event.clipboardData.files].find((file) =>
      file.type.startsWith('image/')
    )
    if (!image) return
    event.preventDefault()
    void processImage(image)
  }

  async function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    input.value = ''
    if (file) await processImage(file)
  }

  async function processImage(file: File) {
    if (file.size > 20 * 1024 * 1024) {
      setFormError('Escolha uma imagem de até 20MB.')
      return
    }

    setIsProcessingImage(true)
    setFormError('')
    try {
      setPendingImage(await compressImage(file))
    } catch {
      setFormError('Não foi possível ler esta imagem. Tente outra foto.')
    } finally {
      setIsProcessingImage(false)
    }
  }

  function handleRemoveImage() {
    setPendingImage(null)
    handleChange('imageUrl', '')
  }

  function handleSaveDraft() {
    if (!draftKey) return

    if (!hasDraftContent(formData)) {
      setDraftMessage('Preencha algum detalhe antes de guardar.')
      return
    }

    localStorage.setItem(draftKey, JSON.stringify(formData))
    setDraftMessage('Rascunho guardado.')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return
    if (!formData.name.trim()) {
      setFormError(`Informe o nome do ${config.itemSingular} para adicionar à lista.`)
      return
    }

    const now = new Date().toISOString()
    const nextQuantity = showQuantity
      ? normalizeGiftQuantity(formData.quantity)
      : 1
    const nextTargetAmount = isFinancialGift
      ? normalizeMoneyAmount(formData.targetAmount)
      : 0

    if (
      showQuantity &&
      initialValue &&
      nextQuantity < getGiftReservedCount(initialValue)
    ) {
      setFormError(
        `Este item já tem ${getGiftReservedCount(
          initialValue
        )} reservas. Libere reservas antes de reduzir o total.`
      )
      return
    }

    if (isFinancialGift && nextTargetAmount <= 0) {
      setFormError('Informe a meta financeira deste presente.')
      return
    }

    if (
      isFinancialGift &&
      initialValue &&
      nextTargetAmount < normalizeMoneyAmount(initialValue.contributedAmount)
    ) {
      setFormError(
        'A meta não pode ficar abaixo do valor que já foi contribuído.'
      )
      return
    }

    if (config.showProductLink && !isValidUrl(formData.link)) {
      setLinkError('Informe uma URL começando com http:// ou https://.')
      return
    }

    stopReadingLink()
    setIsSaving(true)
    let imageUrl = config.showImage ? formData.imageUrl : ''
    let uploadedImageUrl = ''

    if (config.showImage && pendingImage && uploadImage) {
      try {
        uploadedImageUrl = await uploadImage(pendingImage)
        imageUrl = uploadedImageUrl
      } catch {
        setIsSaving(false)
        setFormError('Não foi possível enviar a foto. Tente novamente.')
        return
      }
    }

    const saved = await onSubmit({
      id: initialValue?.id ?? createGiftId(),
      giftKind: currentGiftKind,
      fundingMode: isFinancialGift ? currentFundingMode : 'full',
      targetAmount: nextTargetAmount,
      contributedAmount: initialValue?.contributedAmount ?? 0,
      name: formData.name.trim(),
      link: config.showProductLink ? formData.link.trim() : '',
      note: formData.note.trim(),
      category: showCategories ? formData.category.trim() : '',
      priceRange: showPriceRange ? formData.priceRange : '',
      imageUrl,
      hasDiscount: showDiscount ? formData.hasDiscount : false,
      priority: config.showPriority ? formData.priority : '',
      quantity: isFinancialGift ? 1 : nextQuantity,
      reserved: initialValue?.reserved ?? false,
      reservedBy: initialValue?.reservedBy ?? '',
      reservedContact: initialValue?.reservedContact ?? '',
      reservedCount: initialValue?.reservedCount ?? 0,
      reservations: initialValue?.reservations ?? [],
      createdAt: initialValue?.createdAt ?? now,
      updatedAt: now,
      reservedAt: initialValue?.reservedAt ?? '',
    })
    setIsSaving(false)

    if (!saved) {
      if (uploadedImageUrl) discardImage?.(uploadedImageUrl)
      return
    }

    if (draftKey) localStorage.removeItem(draftKey)

    if (!initialValue) {
      setFormData(createState())
      setPendingImage(null)
      setLinkMessage('')
      linkValues.current = {}
      setSuccessMessage(`${config.itemSingular[0].toUpperCase()}${config.itemSingular.slice(1)} adicionado à lista.`)
      setDraftMessage('')
      setTimeout(() => setSuccessMessage(''), 2500)
    }
  }

  return (
    <form
      className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start"
      onSubmit={handleSubmit}
      onPaste={handleFormPaste}
    >
      <div className="grid gap-5">
        {title || description ? (
          <div className="text-center">
            {title ? (
              <h2 className="text-3xl font-extrabold text-[var(--color-primary-deep)]">
                {title}
              </h2>
            ) : null}
            {description ? (
              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[var(--color-muted)]">
                {description}
              </p>
            ) : null}
          </div>
        ) : null}

        {config.showProductLink ? (
          <div className="grid gap-2">
            <label className="ui-label">
              <span className="flex items-center justify-between gap-3">
                Link do produto
                <span className="text-[10px] font-semibold text-[var(--color-subtle)]">
                  Opcional
                </span>
              </span>
              <input
                inputMode="url"
                className="ui-field"
                placeholder="Cole o link da loja e a gente preenche"
                value={formData.link}
                onChange={(event) => handleLinkChange(event.target.value)}
                onPaste={handleLinkPaste}
                aria-invalid={Boolean(linkError)}
              />
            </label>
            {linkError ? (
              <p className="text-xs font-semibold text-[var(--color-danger)]">
                {linkError}
              </p>
            ) : null}
            <p
              role="status"
              className="text-xs font-semibold text-[var(--color-muted)] empty:hidden"
            >
              {isReadingLink ? 'Buscando os dados do produto...' : linkMessage}
            </p>
            {formData.link.trim() && !isReadingLink && !linkMessage ? (
              <button
                type="button"
                className="ui-button-secondary w-fit"
                onClick={() => void handleReadLink(formData.link)}
                disabled={isSaving}
              >
                Preencher com o link
              </button>
            ) : null}
          </div>
        ) : null}

        {canUseFinancialGift ? (
          <div className="grid gap-4 rounded-lg border border-[var(--color-line)] bg-[var(--color-bg-soft)] p-4">
            <label className="ui-label">
              Tipo do presente
              <select
                className="ui-field"
                value={currentGiftKind}
                onChange={(event) =>
                  handleChange('giftKind', event.target.value)
                }
              >
                <option value="physical">Presente comum</option>
                <option value="financial">Presente financeiro</option>
              </select>
            </label>

            {isFinancialGift ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="ui-label">
                  <span className="flex items-center justify-between gap-3">
                    Meta do presente
                    <span className="text-[10px] font-bold text-[var(--color-primary-deep)]">
                      Obrigatório
                    </span>
                  </span>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    className="ui-field"
                    placeholder="Ex: 2400"
                    value={formData.targetAmount}
                    onChange={(event) =>
                      handleChange('targetAmount', event.target.value)
                    }
                  />
                </label>

                <label className="ui-label">
                  Forma de contribuição
                  <select
                    className="ui-field"
                    value={currentFundingMode}
                    onChange={(event) =>
                      handleChange('fundingMode', event.target.value)
                    }
                  >
                    <option value="full">Uma pessoa fecha o valor</option>
                    <option value="shared">Várias pessoas contribuem</option>
                  </select>
                </label>
              </div>
            ) : null}
          </div>
        ) : null}

        {config.showImage ? (
          <label className="ui-label">
            <span className="flex items-center justify-between gap-3">
              {config.itemImageLabel}
              <span className="text-[10px] font-semibold text-[var(--color-subtle)]">
                Opcional
              </span>
            </span>
            <span className="ui-dropzone">
              {isProcessingImage ? (
                <span>Preparando foto...</span>
              ) : previewImageUrl ? (
                <img
                  src={previewImageUrl}
                  alt=""
                  className="h-44 w-full rounded-lg object-cover"
                />
              ) : (
                <>
                  <Icon
                    name="camera"
                    className="h-9 w-9 text-[var(--color-muted)]"
                  />
                  <span>{config.itemImageEmptyLabel}</span>
                  <span className="text-xs text-[var(--color-subtle)]">
                    JPG, PNG ou WebP. A foto é otimizada automaticamente.
                  </span>
                </>
              )}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                disabled={isProcessingImage || isSaving}
                onChange={handleImageChange}
              />
            </span>
          </label>
        ) : null}

        {config.showImage && previewImageUrl && !isProcessingImage ? (
          <button
            type="button"
            className="-mt-3 w-fit text-xs font-bold text-[var(--color-danger)] underline-offset-4 hover:underline"
            onClick={handleRemoveImage}
            disabled={isSaving}
          >
            Remover foto
          </button>
        ) : null}

        <label className="ui-label">
          <span className="flex items-center justify-between gap-3">
            {config.itemNameLabel}
            <span className="text-[10px] font-bold text-[var(--color-primary-deep)]">
              Obrigatório
            </span>
          </span>
          <input
            className="ui-field"
            placeholder={config.itemNamePlaceholder}
            value={formData.name}
            onChange={(event) => handleChange('name', event.target.value)}
            required
          />
        </label>

        <label className="ui-label">
          <span className="flex items-center justify-between gap-3">
            {config.itemDescriptionLabel}
            <span className="text-[10px] font-semibold text-[var(--color-subtle)]">
              Opcional
            </span>
          </span>
          <textarea
            className="ui-field min-h-[112px] resize-y"
            placeholder={config.itemDescriptionPlaceholder}
            value={formData.note}
            onChange={(event) => handleChange('note', event.target.value)}
          />
        </label>

        {showPriceRange || config.showPriority ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {showPriceRange ? (
              <label className="ui-label">
                <span className="flex items-center justify-between gap-3">
                  Faixa de preço
                  <span className="text-[10px] font-semibold text-[var(--color-subtle)]">
                    Opcional
                  </span>
                </span>
                <select
                  className="ui-field"
                  value={formData.priceRange}
                  onChange={(event) =>
                    handleChange('priceRange', event.target.value)
                  }
                >
                  <option value="">Selecione uma faixa</option>
                  {priceRangeOptions.map((priceRange) => (
                    <option key={priceRange} value={priceRange}>
                      {priceRange}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}

            {config.showPriority ? (
              <label className="ui-label">
                <span className="flex items-center justify-between gap-3">
                  Prioridade
                  <span className="text-[10px] font-semibold text-[var(--color-subtle)]">
                    Opcional
                  </span>
                </span>
                <select
                  className="ui-field"
                  value={formData.priority}
                  onChange={(event) =>
                    handleChange('priority', event.target.value as GiftPriority)
                  }
                >
                  <option value="">Sem prioridade</option>
                  <option value="Baixa">Baixa</option>
                  <option value="Média">Média</option>
                  <option value="Alta">Alta</option>
                </select>
              </label>
            ) : null}
          </div>
        ) : null}

        {showCategories || showQuantity || showDiscount ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {showCategories ? (
              <label className="ui-label">
                <span className="flex items-center justify-between gap-3">
                  Categoria
                  <span className="text-[10px] font-semibold text-[var(--color-subtle)]">
                    Opcional
                  </span>
                </span>
                <select
                  className="ui-field"
                  value={formData.category}
                  onChange={(event) =>
                    handleChange('category', event.target.value)
                  }
                >
                  <option value="">Selecione uma categoria</option>
                  {categoryOptions.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}

            {showQuantity ? (
            <label className="ui-label">
              <span className="flex items-center justify-between gap-3">
                {config.quantityLabel}
                <span className="text-[10px] font-bold text-[var(--color-primary-deep)]">
                  Obrigatório
                </span>
              </span>
              <input
                type="number"
                min="1"
                max="99"
                className="ui-field"
                value={formData.quantity}
                onChange={(event) =>
                  handleChange('quantity', event.target.value)
                }
              />
              <span className="text-xs font-semibold text-[var(--color-muted)]">
                {config.quantityHelp}
              </span>
            </label>
            ) : null}

            {showDiscount ? (
            <label className="ui-label">
              <span className="flex items-center justify-between gap-3">
                Desconto
                <span className="text-[10px] font-semibold text-[var(--color-subtle)]">
                  Opcional
                </span>
              </span>
              <span className="flex min-h-11 items-center gap-3 rounded-md border border-[var(--color-line)] bg-[var(--color-card-soft)] px-3 text-sm font-semibold text-[var(--color-text)]">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-[var(--color-primary-deep)]"
                  checked={formData.hasDiscount}
                  onChange={(event) =>
                    handleChange('hasDiscount', event.target.checked)
                  }
                />
                Está com desconto
              </span>
            </label>
            ) : null}
          </div>
        ) : null}

        {formError ? (
          <p className="rounded-md bg-[rgba(198,29,29,0.1)] px-4 py-3 text-sm font-bold text-[var(--color-danger)]">
            {formError}
          </p>
        ) : null}

        {draftMessage ? (
          <p className="rounded-md bg-[var(--color-bg-soft)] px-4 py-3 text-sm font-bold text-[var(--color-secondary-deep)]">
            {draftMessage}
          </p>
        ) : null}

        {successMessage ? (
          <p className="rounded-md bg-[var(--color-primary-soft)] px-4 py-3 text-sm font-bold text-[var(--color-primary-deep)]">
            {successMessage}
          </p>
        ) : null}

        <div
          className={
            allowDraftSave && draftKey && !initialValue
              ? 'grid gap-3 sm:grid-cols-[1fr_1fr_1.35fr]'
              : 'grid gap-3 sm:grid-cols-2'
          }
        >
          {onCancel ? (
            <button
              type="button"
              className="ui-button-secondary w-full"
              onClick={onCancel}
            >
              Cancelar
            </button>
          ) : null}
          {allowDraftSave && draftKey && !initialValue ? (
            <button
              type="button"
              className="ui-button-secondary w-full"
              onClick={handleSaveDraft}
            >
              <Icon name="save" className="h-5 w-5" />
              Guardar rascunho
            </button>
          ) : null}
          <button
            type="submit"
            className="ui-button-primary w-full"
            disabled={isSaving}
          >
            {isSaving ? 'Salvando...' : submitLabel ?? config.addItemLabel}
            <Icon name="gift" className="h-5 w-5" />
          </button>
        </div>
      </div>

      <GiftPreviewList
        gifts={previewItems}
        title={listPreviewTitle}
        listKind={normalizedListKind}
        showPriceRange={priceRangesEnabled}
      />
    </form>
  )
}

export default GiftForm
