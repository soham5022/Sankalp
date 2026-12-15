-- Owner Provisioning Script for Sankalp
-- Intended Owner: sohammagar2308@gmail.com
-- Usage: Execute via privileged SQL role / service_role after the owner registers and confirms email.

SELECT public.provision_confirmed_owner('sohammagar2308@gmail.com');
