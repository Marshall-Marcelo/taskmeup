import type { Request, Response, NextFunction } from 'express';
import {
  createNewWorkspace,
  createNotice,
  getWorkspaceNotices,
  getWorkspaceDetails,
  getWorkspaces,
  getWorkspaceMembers,
  getWorkspacePendingInvites,
  cancelWorkspaceInvite,
  inviteUserToWorkspace,
  getUserWorkspaceInvites,
  denyWorkspaceInvite,
  acceptWorkspaceInvite,
  doesWorkspaceExist,
  renameWorkspace,
  deleteWorkspace,
  setRoleToMember,
  setRoleToModerator,
  removeMember,
} from '../service/workspace.service.js';
import {
  UnauthorizedError,
  BadRequestError,
  ForbiddenError,
} from '@taskmeup/shared';
import { v7, validate } from 'uuid';

export async function createNewWorkspaceController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { workspaceName } = req.body;
    const userId = req.userId;

    if (!userId) {
      throw new UnauthorizedError('Invalid access');
    }

    const workspace = await createNewWorkspace(workspaceName, userId);

    res.status(201).json({
      workspace,
      message: 'Workspace creation successful',
    });
  } catch (error) {
    next(error);
  }
}

export async function getWorkspaceDetailsController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { workspaceId } = req.params;

    if (!workspaceId || Array.isArray(workspaceId)) {
      throw new BadRequestError('Malformed data');
    }

    const workspace = await getWorkspaceDetails(workspaceId);

    res.status(200).json(workspace);
  } catch (error) {
    next(error);
  }
}

export async function getWorkspacesController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = req.userId;

    if (!userId) {
      throw new UnauthorizedError('Invalid access');
    }

    const workspaces = await getWorkspaces(userId);

    res.status(200).json(workspaces);
  } catch (error) {
    next(error);
  }
}

export async function createNoticeController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { workspaceId } = req.params;
    if (typeof workspaceId !== 'string') {
      throw new BadRequestError('Malformed data');
    }
    if (!req.userId) {
      throw new UnauthorizedError('Unauthorized');
    }

    await createNotice(req.userId, workspaceId, req.body.noticeContent);
    res.status(201).json({ message: 'Notice posted' });
  } catch (error) {
    next(error);
  }
}

export async function getWorkspaceNoticesController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { workspaceId } = req.params;
    if (typeof workspaceId !== 'string') {
      throw new BadRequestError('Malformed data');
    }

    const notices = await getWorkspaceNotices(workspaceId);
    res.status(200).json(notices);
  } catch (error) {
    next(error);
  }
}

export async function getWorkspaceMembersController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { workspaceId } = req.params;

    if (!workspaceId || Array.isArray(workspaceId)) {
      throw new BadRequestError('Malformed data');
    }

    const workspaceMembers = await getWorkspaceMembers(workspaceId);

    res.status(200).json(workspaceMembers);
  } catch (error) {
    next(error);
  }
}

export async function getWorkspacePendingInvitesController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { workspaceId } = req.params;

    if (!workspaceId || Array.isArray(workspaceId)) {
      throw new BadRequestError('Malformed data');
    }

    const pendingInvites = await getWorkspacePendingInvites(workspaceId);

    res.status(200).json(pendingInvites);
  } catch (error) {
    next(error);
  }
}

export async function cancelWorkspaceInviteController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { workspaceId, invitationId } = req.params;
    if (
      typeof workspaceId !== 'string' ||
      typeof invitationId !== 'string' ||
      !validate(invitationId)
    ) {
      throw new BadRequestError('Invalid invitation');
    }

    await cancelWorkspaceInvite(workspaceId, invitationId);
    res.status(200).json({ message: 'Invitation cancelled' });
  } catch (error) {
    next(error);
  }
}

export async function inviteUserToWorkspaceController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const inviterId = req.userId;
    const { workspaceId } = req.params;

    if (!inviterId) {
      throw new UnauthorizedError('Unauthorized');
    }

    if (!workspaceId || Array.isArray(workspaceId)) {
      throw new UnauthorizedError('Unauthorized');
    }

    const { userEmailOrIdInput } = req.body;
    const invitationId = v7();

    await inviteUserToWorkspace(
      userEmailOrIdInput,
      workspaceId,
      invitationId,
      inviterId,
    );

    res.status(201).json({ message: 'User invite sent' });
  } catch (error) {
    next(error);
  }
}

export async function getUserWorkspaceInvitesController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = req.userId;

    if (!userId) {
      throw new UnauthorizedError('Unauthorized');
    }

    const workspaceInvites = await getUserWorkspaceInvites(userId);

    res.status(200).json(workspaceInvites);
  } catch (error) {
    next(error);
  }
}

export async function denyWorkspaceInviteController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = req.userId;
    const { invitationId } = req.body;

    if (!userId) {
      throw new UnauthorizedError('Unauthorized');
    }

    if (!invitationId) {
      throw new BadRequestError('Incomplete data');
    }

    await denyWorkspaceInvite(invitationId, userId);

    res.status(200).json({ message: 'Declined successfully' });
  } catch (error) {
    next(error);
  }
}

export async function acceptWorkspaceInviteController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = req.userId;
    const { invitationId, workspaceId } = req.body;

    if (!userId) {
      throw new UnauthorizedError('Unauthorized');
    }

    if (!invitationId || !workspaceId) {
      throw new BadRequestError('Incomplete Data');
    }

    await acceptWorkspaceInvite(invitationId, workspaceId, userId);

    res.status(201).json({ message: 'Workspace invitation accepted' });
  } catch (error) {
    next(error);
  }
}

export async function verifyWorkspaceExistenceController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { workspaceId } = req.params;

    if (typeof workspaceId !== 'string') {
      throw new BadRequestError('Bad data');
    }

    const isExist = await doesWorkspaceExist(workspaceId);

    res.status(200).json(isExist);
  } catch (error) {
    next(error);
  }
}

export async function renameWorkspaceController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { workspaceId } = req.params;
    const { workspaceName } = req.body;

    if (typeof workspaceId !== 'string') {
      throw new BadRequestError('Bad data');
    }

    const isRenamed = await renameWorkspace(workspaceId, workspaceName);

    res.status(200).json({ message: 'Workspace rename success' });
  } catch (error) {
    next(error);
  }
}

export async function deleteWorkspaceController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { workspaceId } = req.params;

    if (typeof workspaceId !== 'string') {
      throw new BadRequestError('Bad data');
    }

    const isDeleted = await deleteWorkspace(workspaceId);

    if (!isDeleted) {
      throw new ForbiddenError('This is a primary workspace');
    }

    res.status(200).json({ message: 'Workspace deletion success' });
  } catch (error) {
    next(error);
  }
}

export async function setRoleToMemberController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { workspaceId } = req.params;
    const { memberId } = req.body;

    if (typeof workspaceId !== 'string' || typeof memberId !== 'string') {
      throw new BadRequestError('Bad data');
    }

    const isUpdated = await setRoleToMember(workspaceId, memberId);

    if (!isUpdated) {
      throw new BadRequestError('Unable to update member role');
    }

    res.status(200).json({ message: 'Member role updated to member' });
  } catch (error) {
    next(error);
  }
}

export async function setRoleToModeratorController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { workspaceId } = req.params;
    const { memberId } = req.body;

    if (typeof workspaceId !== 'string' || typeof memberId !== 'string') {
      throw new BadRequestError('Bad data');
    }

    const isUpdated = await setRoleToModerator(workspaceId, memberId);

    if (!isUpdated) {
      throw new BadRequestError('Unable to update member role');
    }

    res.status(200).json({ message: 'Member role updated to moderator' });
  } catch (error) {
    next(error);
  }
}

export async function removeMemberController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { workspaceId } = req.params;
    const { memberId } = req.body;
    const userId = req.userId;

    if (typeof workspaceId !== 'string' || typeof memberId !== 'string') {
      throw new BadRequestError('Bad data');
    }

    if (!userId) {
      throw new UnauthorizedError('Unauthorized');
    }

    await removeMember(workspaceId, memberId, userId);

    res.status(200).json({ message: 'Member removed successfully' });
  } catch (error) {
    next(error);
  }
}
