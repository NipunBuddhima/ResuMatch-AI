import mongoose, { Schema, Types } from "mongoose";

export type AdminAction =
  | "USER_SUSPENDED"
  | "USER_REACTIVATED";

export interface IAdminAuditLog {
  _id: Types.ObjectId;
  actorId: Types.ObjectId;
  targetUserId: Types.ObjectId;
  action: AdminAction;
  previousIsActive: boolean;
  nextIsActive: boolean;
  createdAt: Date;
}

const adminAuditLogSchema =
  new Schema<IAdminAuditLog>(
    {
      actorId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },

      targetUserId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },

      action: {
        type: String,
        enum: [
          "USER_SUSPENDED",
          "USER_REACTIVATED",
        ],
        required: true,
      },

      previousIsActive: {
        type: Boolean,
        required: true,
      },

      nextIsActive: {
        type: Boolean,
        required: true,
      },

      createdAt: {
        type: Date,
        default: Date.now,
        required: true,
        immutable: true,
      },
    },
    {
      versionKey: false,
    }
  );

adminAuditLogSchema.index({
  createdAt: -1,
  _id: -1,
});

export default mongoose.model<IAdminAuditLog>(
  "AdminAuditLog",
  adminAuditLogSchema
);