import { useState } from 'react'

export function useForm({ initialValues, validate, onSubmit }) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  function setValue(name, value) {
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  function handleChange(event) {
    const { name, type, value, checked } = event.target
    setValue(name, type === 'checkbox' ? checked : value)
  }

  function handleBlur(event) {
    const { name } = event.target
    const found = validate(values)
    setErrors((current) => ({ ...current, [name]: found[name] }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)

    if (Object.keys(found).length > 0) {
      return
    }

    setSubmitting(true)

    try {
      await onSubmit(values)
    } finally {
      setSubmitting(false)
    }
  }

  function reset() {
    setValues(initialValues)
    setErrors({})
  }

  return {
    values,
    errors,
    submitting,
    setValue,
    handleChange,
    handleBlur,
    handleSubmit,
    reset,
  }
}
