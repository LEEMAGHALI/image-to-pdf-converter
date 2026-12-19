
import { useState } from 'react'
import {
  Upload,
  FileImage,
  X,
  Download,
  FilePlus2,
  Loader2,
  CheckCircle2,
} from 'lucide-react'
import { jsPDF } from 'jspdf'

function App() {
  const [images, setImages] = useState([])
  const [isConverting, setIsConverting] = useState(false)
  const [pdfBlob, setPdfBlob] = useState(null)
  const [error, setError] = useState('')

  const handleFiles = (event) => {
    const files = Array.from(event.target.files || [])
    const imageFiles = files.filter((file) =>
      file.type.startsWith('image/')
    )

    const newImages = imageFiles.map((file) => ({
      id: crypto.randomUUID(),
      file,
      preview: URL.createObjectURL(file),
    }))

    setPdfBlob(null)
    setError('')
    setImages((previous) => [...previous, ...newImages])

    event.target.value = ''
  }

  const removeImage = (id) => {
    const imageToRemove = images.find((image) => image.id === id)

    if (imageToRemove) {
      URL.revokeObjectURL(imageToRemove.preview)
    }

    setPdfBlob(null)
    setError('')
    setImages((previous) =>
      previous.filter((image) => image.id !== id)
    )
  }

  const convertToPDF = async () => {
    if (images.length === 0) return

    setIsConverting(true)
    setPdfBlob(null)
    setError('')

    try {
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      })

      const pageWidth = pdf.internal.pageSize.getWidth()
      const pageHeight = pdf.internal.pageSize.getHeight()
      const margin = 10

      for (let index = 0; index < images.length; index++) {
        const image = images[index]

        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader()

          reader.onload = () => resolve(reader.result)
          reader.onerror = () =>
            reject(new Error('Could not read image'))

          reader.readAsDataURL(image.file)
        })

        const img = new Image()

        await new Promise((resolve, reject) => {
          img.onload = resolve
          img.onerror = () =>
            reject(new Error('Could not load image'))

          img.src = dataUrl
        })

        if (index > 0) {
          pdf.addPage()
        }

        const imageRatio = img.width / img.height
        const availableWidth = pageWidth - margin * 2
        const availableHeight = pageHeight - margin * 2

        let width = availableWidth
        let height = width / imageRatio

        if (height > availableHeight) {
          height = availableHeight
          width = height * imageRatio
        }

        const x = (pageWidth - width) / 2
        const y = (pageHeight - height) / 2

        const format =
          image.file.type === 'image/png' ? 'PNG' : 'JPEG'

        pdf.addImage(dataUrl, format, x, y, width, height)
      }

      const generatedPdf = pdf.output('blob')
      setPdfBlob(generatedPdf)
    } catch (error) {
      console.error('PDF conversion failed:', error)
      setError(
        'Something went wrong while creating your PDF. Please try again.'
      )
    } finally {
      setIsConverting(false)
    }
  }

  const downloadPDF = () => {
    if (!pdfBlob) return

    const url = URL.createObjectURL(pdfBlob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'converted-images.pdf'
    document.body.appendChild(link)
    link.click()
    link.remove()

    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <header className="mb-12 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-red-50 px-4 py-2 text-sm font-medium text-red-600">
            <FileImage size={16} />
            Image to PDF Converter
          </div>

          <h1 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl">
            Convert images into{' '}
            <span className="text-red-500">PDFs</span>
          </h1>

          <p className="mx-auto max-w-xl text-slate-500">
            Upload your images, arrange them, and turn them into
            one PDF document. Simple, fast, and free.
          </p>
        </header>

        {/* Main Section */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

          {/* Upload Area */}
          <label
            htmlFor="image-upload"
            className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center transition hover:border-red-400 hover:bg-red-50/40"
          >
            <div className="mb-4 rounded-full bg-red-100 p-4 text-red-500">
              <Upload size={28} />
            </div>

            <h2 className="mb-2 text-lg font-semibold">
              Drop your images here or browse
            </h2>

            <p className="text-sm text-slate-500">
              Select JPG, PNG, WEBP, and other image files
            </p>

            <span className="mt-5 rounded-lg bg-red-500 px-5 py-2.5 text-sm font-semibold text-white">
              Choose Images
            </span>

            <input
              id="image-upload"
              type="file"
              accept="image/*"
              multiple
              onChange={handleFiles}
              className="hidden"
            />
          </label>

          {/* Image Count and Actions */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold">Your Images</h3>
              <p className="text-sm text-slate-500">
                {images.length}{' '}
                {images.length === 1 ? 'image' : 'images'} added
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={convertToPDF}
                disabled={images.length === 0 || isConverting}
                className="inline-flex items-center gap-2 rounded-lg bg-red-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isConverting ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Converting...
                  </>
                ) : (
                  <>
                    <FileImage size={17} />
                    Convert to PDF
                  </>
                )}
              </button>

              <button
                onClick={downloadPDF}
                disabled={!pdfBlob || isConverting}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Download size={17} />
                Download PDF
              </button>
            </div>
          </div>

          {/* Success Message */}
          {pdfBlob && (
            <div className="mt-6 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-green-700">
              <CheckCircle2 size={22} />
              <div>
                <p className="font-semibold">
                  PDF created successfully!
                </p>
                <p className="text-sm">
                  Your PDF is ready. Click Download PDF to save it.
                </p>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Image Preview */}
          {images.length === 0 ? (
            <div className="mt-6 flex flex-col items-center rounded-xl border border-slate-100 py-12 text-center">
              <FilePlus2
                size={36}
                className="mb-3 text-slate-300"
              />
              <p className="font-medium text-slate-500">
                No images uploaded yet
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Your selected images will appear here.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {images.map((image, index) => (
                <div
                  key={image.id}
                  className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white"
                >
                  <img
                    src={image.preview}
                    alt={image.file.name}
                    className="h-36 w-full object-cover"
                  />

                  <div className="p-3">
                    <p className="truncate text-sm font-medium">
                      {image.file.name}
                    </p>
                    <p className="text-xs text-slate-400">
                      Page {index + 1}
                    </p>
                  </div>

                  <button
                    onClick={() => removeImage(image.id)}
                    aria-label={`Remove ${image.file.name}`}
                    className="absolute right-2 top-2 rounded-full bg-white p-2 text-slate-600 shadow transition hover:bg-red-500 hover:text-white"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Footer */}
        <footer className="mt-8 text-center text-sm text-slate-400">
          Your images stay in your browser. No account required.
        </footer>
      </div>
    </main>
  )
}

export default App
