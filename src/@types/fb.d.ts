type IFbLoginResponse = {
  authResponse: {
    code: string;
  };
  status: string;
};

type IFbLoginCallback = (response: IFbLoginResponse) => void;

type IFBLoginOptions = {
  config_id: string;
  response_type: string;
  override_default_response_type?: boolean;
  display?: string;
  extras?: {
    features?: Array<{ name: string }>;
    setup?: unknown;
    featureType?: string;
    sessionInfoVersion?: string;
  };
};

type IFBInitParams = {
  appId: string;
  autoLogAppEvents: boolean;
  xfbml: boolean;
  version: string;
};

type IFB = {
  login: (fn: IFbLoginCallback, options: IFBLoginOptions) => void;
  init: (params: IFBInitParams) => void;
};

declare const FB: IFB;
