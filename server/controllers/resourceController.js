const CloudResource = require("../models/CloudResource");

// @desc    Get all cloud resources with optional filtering
// @route   GET /api/resources
const getResources = async (req, res, next) => {
  try {
    const { environment, provider, status, search } = req.query;
    const filter = {};

    if (environment) filter.environment = environment;
    if (provider) filter.provider = provider;
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { ownerTeam: { $regex: search, $options: "i" } },
      ];
    }

    const resources = await CloudResource.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ count: resources.length, data: resources });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new cloud resource
// @route   POST /api/resources
const createResource = async (req, res, next) => {
  try {
    const resource = await CloudResource.create(req.body);
    res.status(201).json({ data: resource });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a cloud resource (cost, status, ownerTeam)
// @route   PATCH /api/resources/:id
const updateResource = async (req, res, next) => {
  try {
    const resource = await CloudResource.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!resource) {
      return res.status(404).json({ message: "Cloud resource not found" });
    }

    res.status(200).json({ data: resource });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a cloud resource
// @route   DELETE /api/resources/:id
const deleteResource = async (req, res, next) => {
  try {
    const resource = await CloudResource.findByIdAndDelete(req.params.id);

    if (!resource) {
      return res.status(404).json({ message: "Cloud resource not found" });
    }

    res.status(200).json({ message: "Resource deleted", id: req.params.id });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getResources,
  createResource,
  updateResource,
  deleteResource,
};