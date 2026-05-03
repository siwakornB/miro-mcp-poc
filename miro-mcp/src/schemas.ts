import { z } from "zod";

const boardIdField = z.string().min(1).optional();
const itemIdField = z.string().min(1);

const positionSchema = z.object({
  x: z.number(),
  y: z.number(),
  origin: z.enum(["center", "top_left"]).optional()
});

const geometrySchema = z.object({
  width: z.number().positive().optional(),
  height: z.number().positive().optional(),
  rotation: z.number().optional()
}).partial();

const parentSchema = z.object({
  id: z.string().min(1)
});

export const listBoardsSchema = z.object({
  limit: z.number().int().min(1).max(50).optional(),
  cursor: z.string().min(1).optional()
});

export const listItemsSchema = z.object({
  boardId: boardIdField,
  limit: z.number().int().min(1).max(50).optional(),
  cursor: z.string().min(1).optional(),
  type: z.string().min(1).optional()
});

export const getItemSchema = z.object({
  boardId: boardIdField,
  itemId: itemIdField
});

export const createTextSchema = z.object({
  boardId: boardIdField,
  data: z.object({
    content: z.string().min(1)
  }),
  style: z.record(z.string(), z.unknown()).optional(),
  position: positionSchema.optional(),
  geometry: geometrySchema.optional(),
  parent: parentSchema.optional()
});

export const updateTextSchema = z.object({
  boardId: boardIdField,
  itemId: itemIdField,
  data: z.object({
    content: z.string().min(1)
  }).optional(),
  style: z.record(z.string(), z.unknown()).optional(),
  position: positionSchema.optional(),
  geometry: geometrySchema.optional(),
  parent: parentSchema.optional()
}).refine((value) => {
  return Boolean(value.data || value.style || value.position || value.geometry || value.parent);
}, "At least one update field is required.");

export const createShapeSchema = z.object({
  boardId: boardIdField,
  data: z.object({
    shape: z.string().min(1),
    content: z.string().optional()
  }),
  style: z.record(z.string(), z.unknown()).optional(),
  position: positionSchema.optional(),
  geometry: geometrySchema.optional(),
  parent: parentSchema.optional()
});

export const createStickyNoteSchema = z.object({
  boardId: boardIdField,
  data: z.object({
    content: z.string().min(1),
    shape: z.enum(["square", "rectangle"]).optional()
  }),
  style: z.record(z.string(), z.unknown()).optional(),
  position: positionSchema.optional(),
  geometry: geometrySchema.optional(),
  parent: parentSchema.optional()
});

export const updateStickyNoteSchema = z.object({
  boardId: boardIdField,
  itemId: itemIdField,
  data: z.object({
    content: z.string().min(1).optional(),
    shape: z.enum(["square", "rectangle"]).optional()
  }).optional(),
  style: z.record(z.string(), z.unknown()).optional(),
  position: positionSchema.optional(),
  geometry: geometrySchema.optional(),
  parent: parentSchema.optional()
}).refine((value) => {
  return Boolean(value.data || value.style || value.position || value.geometry || value.parent);
}, "At least one update field is required.");

export const createConnectorSchema = z.object({
  boardId: boardIdField,
  startItem: z.object({
    id: z.string().min(1),
    snapTo: z.string().optional()
  }),
  endItem: z.object({
    id: z.string().min(1),
    snapTo: z.string().optional()
  }),
  shape: z.enum(["straight", "elbowed", "curved"]).optional(),
  style: z.record(z.string(), z.unknown()).optional(),
  captions: z.array(z.record(z.string(), z.unknown())).optional()
});

export const updateShapeSchema = z.object({
  boardId: boardIdField,
  itemId: itemIdField,
  data: z.object({
    shape: z.string().min(1).optional(),
    content: z.string().optional()
  }).optional(),
  style: z.record(z.string(), z.unknown()).optional(),
  position: positionSchema.optional(),
  geometry: geometrySchema.optional(),
  parent: parentSchema.optional()
}).refine((value) => {
  return Boolean(value.data || value.style || value.position || value.geometry || value.parent);
}, "At least one update field is required.");

export const moveItemSchema = z.object({
  boardId: boardIdField,
  itemId: itemIdField,
  x: z.number(),
  y: z.number(),
  origin: z.enum(["center", "top_left"]).optional()
});

export const deleteItemSchema = z.object({
  boardId: boardIdField,
  itemId: itemIdField
});

export type ListBoardsInput = z.infer<typeof listBoardsSchema>;
export type ListItemsInput = z.infer<typeof listItemsSchema>;
export type GetItemInput = z.infer<typeof getItemSchema>;
export type CreateTextInput = z.infer<typeof createTextSchema>;
export type UpdateTextInput = z.infer<typeof updateTextSchema>;
export type CreateShapeInput = z.infer<typeof createShapeSchema>;
export type CreateStickyNoteInput = z.infer<typeof createStickyNoteSchema>;
export type UpdateStickyNoteInput = z.infer<typeof updateStickyNoteSchema>;
export type CreateConnectorInput = z.infer<typeof createConnectorSchema>;
export type UpdateShapeInput = z.infer<typeof updateShapeSchema>;
export type MoveItemInput = z.infer<typeof moveItemSchema>;
export type DeleteItemInput = z.infer<typeof deleteItemSchema>;
