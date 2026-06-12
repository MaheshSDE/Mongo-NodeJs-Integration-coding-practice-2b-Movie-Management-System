const Movie = require('../models/Movie')

const createMovie = async (req, res) => {
  try {
    const {movieId, title, director, genre, releaseYear, rating, price} =
      req.body

    if (
      !movieId ||
      !title ||
      !director ||
      !genre ||
      releaseYear === undefined ||
      rating === undefined ||
      price === undefined
    ) {
      return res.status(400).json({
        message: 'MovieId is required and must be unique',
      })
    }

    const existingMovie = await Movie.findOne({movieId})

    if (existingMovie) {
      return res.status(400).json({
        message: 'MovieId is required and must be unique',
      })
    }

    const movie = new Movie({
      movieId,
      title,
      director,
      genre,
      releaseYear,
      rating,
      price,
    })

    const savedMovie = await movie.save()

    res.status(201).json(savedMovie)
  } catch (err) {
    res.status(400).json({
      message: err.message,
    })
  }
}

const getAllMovies = async (req, res) => {
  try {
    const filterObj = {}

    // FILTERING
    if (req.query.filter) {
      const filters = Array.isArray(req.query.filter)
        ? req.query.filter
        : [req.query.filter]

      for (const item of filters) {
        const [field, value] = item.split(':')

        if (!field || value === undefined) {
          return res.status(400).json({
            message: 'Invalid filter or sort parameter',
          })
        }

        if (
          field === 'rating' ||
          field === 'price' ||
          field === 'releaseYear'
        ) {
          filterObj[field] = Number(value)
        } else {
          filterObj[field] = value
        }
      }
    }

    let query = Movie.find(filterObj)

    // SORTING
    if (req.query.sort) {
      const sortFields = req.query.sort.split(',')

      const sortObj = {}

      sortFields.forEach(field => {
        if (field.startsWith('-')) {
          sortObj[field.substring(1)] = -1
        } else {
          sortObj[field] = 1
        }
      })

      query = query.sort(sortObj)
    }

    const movies = await query

    res.status(200).json({
      count: movies.length,
      movies,
    })
  } catch (err) {
    res.status(400).json({
      message: 'Invalid filter or sort parameter',
    })
  }
}

const getMovieById = async (req, res) => {
  try {
    const {id} = req.params

    const movie = await Movie.findOne({movieId: id})

    if (!movie) {
      return res.status(404).json({
        message: 'Movie not found',
      })
    }

    res.status(200).json(movie)
  } catch (err) {
    res.status(500).json({
      message: err.message,
    })
  }
}

const updateMovie = async (req, res) => {
  try {
    const {id} = req.params

    const movie = await Movie.findOneAndUpdate({movieId: id}, req.body, {
      new: true,
    })

    if (!movie) {
      return res.status(404).json({
        message: 'Movie not found',
      })
    }

    res.status(200).json(movie)
  } catch (err) {
    res.status(500).json({
      message: err.message,
    })
  }
}

const deleteMovie = async (req, res) => {
  try {
    const {id} = req.params

    const movie = await Movie.findOneAndDelete({
      movieId: id,
    })

    if (!movie) {
      return res.status(404).json({
        message: 'Movie not found',
      })
    }

    res.status(200).json({
      message: 'Movie deleted successfully',
    })
  } catch (err) {
    res.status(500).json({
      message: err.message,
    })
  }
}

module.exports = {
  createMovie,
  getAllMovies,
  getMovieById,
  updateMovie,
  deleteMovie,
}
