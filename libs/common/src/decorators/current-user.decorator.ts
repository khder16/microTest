import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';

export const CurrentUser = createParamDecorator(
  (data: string | undefined, context: ExecutionContext) => {
    // Check if it's a GraphQL context
    const ctx = GqlExecutionContext.create(context);
    const gqlContext = ctx.getContext();
    
    if (gqlContext && gqlContext.req) {
      const user = gqlContext.req.user;
      return data ? user?.[data] : user;
    }

    // Fallback to HTTP context
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    return data ? user?.[data] : user;
  },
);
