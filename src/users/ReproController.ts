import { Body, Controller, Post, Route, SuccessResponse } from '@tsoa/runtime';

/** Single link body */
export interface SingleAddLinkRequestBody {
  link: string;
}

/** Batch add link body */
export interface BatchAddLinkRequestBody {
  links: {
    link: string;
  }[];
}

/** Union that triggers the ValidateError issue */
export type AddLinkRequestBody = SingleAddLinkRequestBody | BatchAddLinkRequestBody;

@Route('repro')
export class ReproController extends Controller {
  @Post()
  @SuccessResponse('200')
  public async addLink(@Body() body: AddLinkRequestBody) {
    return body;
  }
}
