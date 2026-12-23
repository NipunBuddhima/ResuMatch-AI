import mongoose, {
  Schema,
  Types,
} from "mongoose";

export type NotificationType =
  | "resume_uploaded"
  | "analysis_completed"
  | "job_match_completed"
  | "resume_improvement_completed";

export interface INotification {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  type: NotificationType;
  title: string;
  message: string;
  link: string;
  eventKey: string;
  readAt: Date | null;
  createdAt: Date;
}

const notificationSchema =
  new Schema<INotification>(
    {
      userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },

      type: {
        type: String,
        enum: [
          "resume_uploaded",
          "analysis_completed",
          "job_match_completed",
          "resume_improvement_completed",
        ],
        required: true,
      },

      title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 150,
      },

      message: {
        type: String,
        required: true,
        maxlength: 500,
      },

      link: {
        type: String,
        required: true,
      },

      eventKey: {
        type: String,
        required: true,
        maxlength: 250,
      },

      readAt: {
        type: Date,
        default: null,
      },

      createdAt: {
        type: Date,
        default: Date.now,
        immutable: true,
      },
    },
    {
      versionKey: false,
    }
  );

notificationSchema.index({
  userId: 1,
  createdAt: -1,
  _id: -1,
});

notificationSchema.index({
  userId: 1,
  readAt: 1,
  createdAt: -1,
  _id: -1,
});

notificationSchema.index(
  {
    userId: 1,
    eventKey: 1,
  },
  {
    unique: true,
  }
);

export default mongoose.model<INotification>(
  "Notification",
  notificationSchema
);