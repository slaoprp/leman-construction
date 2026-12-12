export default {
  get(key: string) {
    return process.env[key]
  }
}
